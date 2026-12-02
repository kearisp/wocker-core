import {Cli} from "@kearisp/cli";
import {Global, Module} from "../decorators";
import {
    AppService,
    AppConfigService,
    AppFileSystemService,
    ProcessService,
    StdinService,
    StdoutService,
    StderrService,
    EventService,
    LogService,
    ProjectRepository
} from "../services";
import {
    WOCKER_VERSION_KEY,
    WOCKER_VERSION,
    WOCKER_DATA_DIR_KEY,
    WOCKER_DATA_DIR,
    FILE_SYSTEM_DRIVER_KEY,
    STDIN_KEY,
    STDOUT_KEY,
    STDERR_KEY
} from "../env";


@Global()
@Module({
    providers: [
        Cli,
        {
            provide: WOCKER_VERSION_KEY,
            useValue: WOCKER_VERSION
        },
        {
            provide: WOCKER_DATA_DIR_KEY,
            useValue: WOCKER_DATA_DIR
        },
        {
            provide: STDIN_KEY,
            useValue: process.stdin
        },
        {
            provide: STDOUT_KEY,
            useValue: process.stdout
        },
        {
            provide: STDERR_KEY,
            useValue: process.stderr
        },
        AppService,
        AppConfigService,
        AppFileSystemService,
        ProjectRepository,
        ProcessService,
        StdinService,
        StdoutService,
        StderrService,
        EventService,
        LogService
    ],
    exports: [
        Cli,
        WOCKER_VERSION_KEY,
        WOCKER_DATA_DIR_KEY,
        FILE_SYSTEM_DRIVER_KEY,
        STDIN_KEY,
        STDOUT_KEY,
        STDERR_KEY,
        AppService,
        AppConfigService,
        AppFileSystemService,
        ProjectRepository,
        ProcessService,
        StdinService,
        StdoutService,
        StderrService,
        EventService,
        LogService
    ]
})
export class CoreModule {}
