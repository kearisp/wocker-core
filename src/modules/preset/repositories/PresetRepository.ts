import {FileSystem, FileSystemDriver, Version, VersionRange} from "@wocker/helpers";
import {Injectable, Inject} from "../../../decorators";
import {LogService} from "../../../services/LogService";
import {Preset} from "../makes/Preset";
import {ExternalPresetProvider} from "../providers/ExternalPresetProvider";
import {GithubPresetProvider} from "../providers/GithubPresetProvider";
import {PresetProvider} from "../types/PresetProvider";
import {FILE_SYSTEM_DRIVER_KEY} from "../../../env";


@Injectable("PRESET_REPOSITORY")
export class PresetRepository {
    protected readonly providers: PresetProvider[];

    public constructor(
        @Inject(FILE_SYSTEM_DRIVER_KEY)
        protected readonly driver: FileSystemDriver,
        protected readonly logService: LogService,
        githubProvider: GithubPresetProvider,
        externalProvider: ExternalPresetProvider
    ) {
        this.providers = [githubProvider, externalProvider];
    }

    public register(provider: PresetProvider): void {
        this.providers.unshift(provider);
    }

    public get(name: string): Preset | null {
        return this.searchOne({name});
    }

    public search(options: PresetRepository.SearchParams = {}): Preset[] {
        const {source, path} = options;

        let {name, version} = options;

        if(name) {
            const [specName, specVersion] = this.resolveSpec(name);

            name = specName;
            version = version || specVersion;
        }

        const presets: Preset[] = [];

        for(const provider of this.providers) {
            if(source && source !== provider.source) {
                continue;
            }

            for(const item of provider.list()) {
                if(name && name !== item.name) {
                    continue;
                }

                if(path && path !== item.path) {
                    continue;
                }

                if(version && item.version && !this.matchVersion(version, item.version)) {
                    continue;
                }

                try {
                    const preset = this.load(provider, item);

                    if(version && !item.version && !this.matchVersion(version, preset.version)) {
                        continue;
                    }

                    presets.push(preset);
                }
                catch(err) {
                    this.logService.error((err as Error).message, {
                        name: item.name,
                        source: provider.source,
                        path: item.path
                    });
                }
            }
        }

        if(name) {
            return presets.sort((a, b) => {
                return Version.parse(b.version || "0.0.0").compare(a.version || "0.0.0");
            });
        }

        return presets;
    }

    public searchOne(options: PresetRepository.SearchParams = {}): Preset | null {
        const presets = this.search(options);

        if(presets.length === 0) {
            return null;
        }

        return presets.reduce((best, preset) => {
            if(!Version.valid(preset.version) || !Version.valid(best.version)) {
                return best;
            }

            return Version.parse(preset.version).compare(best.version) > 0 ? preset : best;
        });
    }

    protected load(provider: PresetProvider, item: PresetProvider.Item): Preset {
        const fs = new FileSystem(item.path, this.driver);

        return new class extends Preset {
            public constructor(data: Preset.Data) {
                super(data);
            }

            // noinspection JSUnusedGlobalSymbols
            public save(): void {
                provider.save(this);
            }

            // noinspection JSUnusedGlobalSymbols
            public delete(): void {
                provider.delete(this);
            }
        }({
            ...fs.readJSON("config.json"),
            name: item.name,
            source: provider.source,
            path: item.path
        });
    }

    protected matchVersion(range: string, version: string): boolean {
        return Version.valid(version) && VersionRange.parse(range).match(version);
    }

    protected resolveSpec(name: string): [string, string | undefined] {
        const at = name.lastIndexOf("@");

        if(at > 0) {
            return [name.slice(0, at), name.slice(at + 1)];
        }

        return [name, undefined];
    }
}

export namespace PresetRepository {
    export type SearchParams = Partial<{
        name: string;
        source: string;
        version: string;
        path: string;
    }>;
}
