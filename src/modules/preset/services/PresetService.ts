import {EnvConfig} from "../../../types";
import {Preset} from "../makes/Preset";


export abstract class PresetService {
    public abstract getImageName(preset: any, buildArgs?: EnvConfig): string;
    public abstract save(preset: any): Promise<void>;
    public abstract get(name: string): Promise<any|null>;
    public abstract search(options?: PresetService.SearchParams): Preset[];
    public abstract searchOne(options?: PresetService.SearchParams): Preset | null;
}

export namespace PresetService {
    export type SearchParams = Partial<{
        name: string;
        source: string;
        version: string;
        path: string;
    }>;
}

/** @deprecated */
export type PresetServiceSearchOptions = PresetService.SearchParams;
