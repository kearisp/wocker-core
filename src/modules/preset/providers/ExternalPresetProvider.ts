import {FileSystem, FileSystemDriver} from "@wocker/helpers";
import {Inject, Injectable} from "../../../decorators";
import {AppService} from "../../../services/AppService";
import {PresetSource} from "../../../types";
import {Preset} from "../makes/Preset";
import {PresetProvider} from "../types/PresetProvider";
import {FILE_SYSTEM_DRIVER_KEY} from "../../../env";


@Injectable()
export class ExternalPresetProvider extends PresetProvider {
    public readonly source: PresetSource = PresetSource.EXTERNAL;

    public constructor(
        protected readonly appService: AppService,
        @Inject(FILE_SYSTEM_DRIVER_KEY)
        protected readonly driver: FileSystemDriver
    ) {
        super();
    }

    public list(): PresetProvider.Item[] {
        const {
            presets = []
        } = this.appService.config;

        return presets.flatMap(({name, path}) => {
            return path ? [{name, path}] : [];
        });
    }

    public save(preset: Preset): void {
        const fs = new FileSystem(preset.path!, this.driver);

        fs.writeJSON("config.json", preset.toObject());

        this.appService.registerPreset({
            name: preset.name,
            source: this.source,
            path: preset.path
        });
    }

    public delete(preset: Preset): void {
        this.appService.unregisterPreset(preset.path!);
    }
}
