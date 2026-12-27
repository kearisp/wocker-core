import {Injectable} from "../../../decorators";
import {AppService} from "../../../services/AppService";
import {PresetSource} from "../../../types";
import {Preset} from "../makes/Preset";
import {PresetProvider} from "../types/PresetProvider";


@Injectable()
export class GithubPresetProvider extends PresetProvider {
    public readonly source: PresetSource = PresetSource.GITHUB;

    public constructor(
        protected readonly appService: AppService
    ) {
        super();
    }

    public list(): PresetProvider.Item[] {
        const fs = this.appService.fs;

        if(!fs.exists("presets")) {
            return [];
        }

        return fs.readdir("presets")
            .filter((dirName) => dirName !== ".tmp")
            .map((dirName) => {
                const at = dirName.lastIndexOf("@");

                return {
                    name: at > 0 ? dirName.slice(0, at) : dirName,
                    version: at > 0 ? dirName.slice(at + 1) : undefined,
                    path: fs.path("presets", dirName)
                };
            });
    }

    public delete(preset: Preset): void {
        const fs = this.appService.fs.cd(preset.path!);

        if(fs.exists()) {
            fs.rm("", {
                recursive: true
            });
        }
    }
}
