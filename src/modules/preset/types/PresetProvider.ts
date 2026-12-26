import {PresetSource} from "../../../types";
import {Preset} from "../makes/Preset";


export abstract class PresetProvider {
    public abstract readonly source: PresetSource;

    public abstract list(): PresetProvider.Item[];

    public save(_preset: Preset): void {}

    public delete(_preset: Preset): void {}
}

export namespace PresetProvider {
    export type Item = {
        name: string;
        version?: string;
        path: string;
    };
}
