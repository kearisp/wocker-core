import {
    WriteFileOptions,
    MakeDirectoryOptions,
    RmOptions,
    WriteStream,
    ReadStream
} from "fs";
import {FileSystem, FileSystemDriver} from "@wocker/helpers";
import {AppConfigService} from "../../../services/AppConfigService";
import {PluginConfig} from "../../../makes";
import {Injectable, Inject} from "../../../decorators";
import {PLUGIN_DIR_KEY, FILE_SYSTEM_DRIVER_KEY} from "../../../env";


@Injectable()
export class PluginConfigService {
    protected _fs?: FileSystem;

    public constructor(
        protected readonly appConfigService: AppConfigService,
        @Inject(PLUGIN_DIR_KEY)
        protected readonly pluginDir: string,
        @Inject(FILE_SYSTEM_DRIVER_KEY)
        protected readonly driver: FileSystemDriver
    ) {}

    public get fs(): FileSystem {
        if(!this._fs) {
            if(!this.pluginDir) {
                throw new Error("Plugin dir missed");
            }

            this._fs = new FileSystem(this.pluginDir, this.driver);

            if(!this._fs.exists()) {
                this._fs.mkdir("", {
                    recursive: true
                });
            }
        }

        return this._fs;
    }

    public getConfig<T extends typeof PluginConfig>(Config: T): InstanceType<T> {
        return Config.make(this.fs);
    }

    public isVersionGTE(version: string): boolean {
        if(!this.appConfigService.isVersionGTE) {
            return false;
        }

        return this.appConfigService.isVersionGTE(version);
    }

    /** @deprecated */
    public dataPath(...parts: string[]): string {
        return this.fs.path(...parts);
    }

    /** @deprecated */
    public mkdir(path: string, options?: MakeDirectoryOptions): void {
        this.fs.mkdir(path, options);
    }

    /** @deprecated */
    public async writeFile(path: string, data: string | NodeJS.ArrayBufferView, options?: WriteFileOptions): Promise<void> {
        this.fs.writeFile(path, data, options);
    }

    /** @deprecated */
    public writeJSON(path: string, data: any, options?: WriteFileOptions): void {
        this.fs.writeJSON(path, data, options);
    }

    /** @deprecated */
    public readJSON(path: string): any {
        return this.fs.readJSON(path);
    }

    /** @deprecated */
    public exists(path: string): boolean {
        return this.fs.exists(path);
    }

    /** @deprecated */
    public async rm(path: string, options?: RmOptions): Promise<void> {
        this.fs.rm(path, options);
    }

    /** @deprecated */
    public async readdir(path: string): Promise<string[]> {
        return this.fs.readdir(path);
    }

    /** @deprecated */
    public createWriteSteam(path: string): WriteStream {
        return this.fs.createWriteStream(path);
    }

    /** @deprecated */
    public createReadStream(path: string): ReadStream {
        return this.fs.createReadStream(path);
    }
}
