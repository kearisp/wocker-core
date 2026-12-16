import {Injectable, Inject} from "../decorators";
import {Version} from "@wocker/helpers";
import {AppConfig} from "../makes/AppConfig";
import {AppFileSystemService} from "./AppFileSystemService";
import {ProcessService} from "./ProcessService";
import {LogService} from "./LogService";
import {ProjectRef, PluginRef, PresetRef, ProjectType} from "../types";
import {
    WOCKER_VERSION_KEY,
    WOCKER_DATA_DIR_KEY,
    WOCKER_INTERNAL_ALLOWED_MOUNTS
} from "../env";


type TypeMap = {
    [type: string]: string;
};

@Injectable("APP_SERVICE")
export class AppService {
    protected _config?: AppConfig;
    protected readonly mapTypes: TypeMap = {
        [ProjectType.IMAGE]: "Image",
        [ProjectType.PRESET]: "Preset",
        [ProjectType.DOCKERFILE]: "Dockerfile"
    };

    public constructor(
        @Inject(WOCKER_VERSION_KEY)
        public readonly version: string,
        @Inject(WOCKER_DATA_DIR_KEY)
        protected readonly dataDir: string,
        public readonly fs: AppFileSystemService,
        protected readonly processService: ProcessService,
        protected readonly logService: LogService
    ) {}

    public get config(): AppConfig {
        if(!this._config) {
            this._config = AppConfig.make(this.fs);
        }

        return this._config;
    }

    public get debug(): boolean {
        return this.config.debug || false;
    }

    public set debug(debug: boolean) {
        this.config.debug = debug;
    }

    public get projects(): ProjectRef[] {
        return this.config.projects;
    }

    public get plugins(): PluginRef[] {
        return this.config.plugins;
    }

    public get presets(): PresetRef[] {
        return this.config.presets;
    }

    public isVersionGT(version: string): boolean {
        return Version.parse(this.version).compare(version) > 0;
    }

    public isVersionGTE(version: string): boolean {
        return Version.parse(this.version).compare(version) >= 0;
    }

    public getProjectTypes() {
        if(this.isExperimentalEnabled("projectComposeType")) {
            return {
                ...this.mapTypes,
                [ProjectType.COMPOSE]: "Docker compose"
            };
        }

        return this.mapTypes;
    }

    public getProject(name: string): ProjectRef | undefined {
        return this.config.getProject(name);
    }

    public addProject(name: string, path: string): void {
        this.config.addProject(name, path);
        this.config.save();
    }

    public removeProject(name: string): void {
        this.config.removeProject(name);
        this.config.save();
    }

    public hasPlugin(name: string): boolean {
        return this.config.plugins.some((ref) => ref.name === name);
    }

    public addPlugin(name: string, env?: PluginRef["env"]): void {
        this.config.addPlugin(name, env);
        this.config.save();
    }

    public removePlugin(name: string): void {
        this.config.removePlugin(name);
        this.config.save();
    }

    public registerPreset(presetRef: PresetRef): void {
        this.config.registerPreset(presetRef);
        this.config.save();
    }

    public unregisterPreset(path: string): void {
        this.config.unregisterPreset(path);
        this.config.save();
    }

    public getEnv(key: string, byDefault?: string): string|undefined;
    public getEnv(key: string, byDefault: string): string;
    public getEnv(key: string, byDefault?: string): string | undefined {
        return this.config.getEnv(key, byDefault);
    }

    public setEnv(key: string, value: string): void {
        this.config.setEnv(key, value);
        this.config.save();
    }

    public unsetEnv(key: string): void {
        this.config.unsetEnv(key);
        this.config.save();
    }

    public getMeta(key: string, byDefault?: string): string|undefined
    public getMeta(key: string, byDefault: string): string;
    public getMeta(key: string, byDefault?: string): string|undefined {
        return this.config.getMeta(key, byDefault);
    }

    public setMeta(key: string, value: string): void {
        this.config.setMeta(key, value);
        this.config.save();
    }

    public unsetMeta(key: string): void {
        this.config.unsetMeta(key);
        this.config.save();
    }

    public get experimentalFeatures(): string[] {
        return [
            "projectComposeType",
            "buildKit",
            "presetV2",
            "dns"
        ];
    }

    public isExperimentalEnabled(key: string): boolean {
        return this.config.getMeta(`experimental.${key}`) === "enabled";
    }

    public isAllowedPath(path: string, internal: boolean = false): boolean {
        return this.config.isMountAllowed(path, internal ? [...WOCKER_INTERNAL_ALLOWED_MOUNTS, this.dataDir] : []);
    }

    public save(): void {
        this.config.save();
    }
}
