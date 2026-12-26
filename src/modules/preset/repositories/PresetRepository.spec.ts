import {describe, it, expect, beforeEach} from "@jest/globals";
import {vol} from "memfs";
import {Module} from "../../../decorators";
import {Factory} from "../../../core";
import {AppService} from "../../../services";
import {PresetSource} from "../../../types";
import {ExternalPresetProvider} from "../providers/ExternalPresetProvider";
import {GithubPresetProvider} from "../providers/GithubPresetProvider";
import {PresetProvider} from "../types/PresetProvider";
import {PresetRepository} from "./PresetRepository";
import {WOCKER_DATA_DIR} from "../../../env";


describe("PresetRepository", (): void => {
    const EXTERNAL_PATH = "/home/wocker-test/presets/ext",
          INTERNAL_PATH = "/wocker/presets/foo";

    class InternalProvider extends PresetProvider {
        public readonly source: PresetSource = PresetSource.INTERNAL;

        public list(): PresetProvider.Item[] {
            return [{name: "foo", path: INTERNAL_PATH}];
        }
    }

    beforeEach((): void => {
        vol.reset();

        vol.fromJSON({
            "wocker.config.json": JSON.stringify({
                presets: [{name: "ext", path: EXTERNAL_PATH}]
            }),
            "presets/foo@1.0.0/config.json": JSON.stringify({version: "1.0.0"}),
            "presets/foo@1.1.0/config.json": JSON.stringify({version: "1.1.0"}),
            "presets/.tmp/foo/config.json": JSON.stringify({version: "9.0.0"})
        }, WOCKER_DATA_DIR);

        vol.fromJSON({
            [`${EXTERNAL_PATH}/config.json`]: JSON.stringify({version: "1.0.0"}),
            [`${INTERNAL_PATH}/config.json`]: JSON.stringify({version: "1.1.0"})
        });
    });

    const getContext = async () => {
        @Module({
            providers: [
                GithubPresetProvider,
                ExternalPresetProvider,
                PresetRepository
            ]
        })
        class TestModule {}

        const context = await Factory.create(TestModule, {fsDriver: vol as any});

        return {
            appService: context.get(AppService),
            presetRepository: context.get(PresetRepository)
        };
    };

    it("should find the latest version by a name without a version", async (): Promise<void> => {
        const {presetRepository} = await getContext();

        expect(presetRepository.search({name: "foo"}).map((preset) => preset.version)).toEqual(["1.1.0", "1.0.0"]);
        expect(presetRepository.get("foo")?.version).toBe("1.1.0");
    });

    it("should find a preset by a name with a version", async (): Promise<void> => {
        const {presetRepository} = await getContext();

        expect(presetRepository.get("foo@1.0.0")?.version).toBe("1.0.0");
        expect(presetRepository.get("foo@3.0.0")).toBeNull();
    });

    it("should match a version from the config when the provider doesn't know it", async (): Promise<void> => {
        const {presetRepository} = await getContext();

        presetRepository.register(new InternalProvider());

        expect(presetRepository.get("ext@1.0.0")?.path).toBe(EXTERNAL_PATH);
        expect(presetRepository.get("ext@2.0.0")).toBeNull();
        expect(presetRepository.get("foo@1.1.0")?.path).toBe(INTERNAL_PATH);
        expect(presetRepository.get("foo@1.0.0")?.source).toBe(PresetSource.GITHUB);
    });

    it("should not match a version when the config has none", async (): Promise<void> => {
        vol.writeFileSync(`${EXTERNAL_PATH}/config.json`, "{}");

        const {presetRepository} = await getContext();

        expect(presetRepository.get("ext")).not.toBeNull();
        expect(presetRepository.get("ext@1.0.0")).toBeNull();
    });

    it("should search in a registered provider",async (): Promise<void> => {
        const {presetRepository} = await getContext();

        expect(presetRepository.searchOne({source: PresetSource.INTERNAL})).toBeNull();

        presetRepository.register(new InternalProvider());

        expect(presetRepository.searchOne({source: PresetSource.INTERNAL})?.path).toBe(INTERNAL_PATH);
    });

    it("should prefer a registered provider when versions are equal", async (): Promise<void> => {
        const {presetRepository} = await getContext();

        presetRepository.register(new InternalProvider());

        expect(presetRepository.get("foo")?.source).toBe(PresetSource.INTERNAL);
    });

    it("should delete only the files of a github preset", async (): Promise<void> => {
        const {presetRepository} = await getContext();

        presetRepository.get("foo@1.0.0")?.delete();

        expect(vol.existsSync(`${WOCKER_DATA_DIR}/presets/foo@1.0.0`)).toBe(false);
        expect(vol.existsSync(`${WOCKER_DATA_DIR}/presets/foo@1.1.0`)).toBe(true);
    });

    it("should unregister an external preset and keep its files", async (): Promise<void> => {
        const {appService, presetRepository} = await getContext();

        presetRepository.get("ext")?.delete();

        expect(appService.presets).toEqual([]);
        expect(vol.existsSync(`${EXTERNAL_PATH}/config.json`)).toBe(true);
    });

    it("should save an external preset", async (): Promise<void> => {
        const {presetRepository} = await getContext(),
              preset = presetRepository.get("ext")!;

        preset.image = "node:latest";
        preset.save();

        expect(JSON.parse(vol.readFileSync(`${EXTERNAL_PATH}/config.json`).toString()).image).toBe("node:latest");
    });
});
