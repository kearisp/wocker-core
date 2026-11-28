import {Inject, Injectable} from "../decorators";
import {STDERR_KEY} from "../env";
import {WriteStreamService} from "./WriteStreamService";


@Injectable("CORE_STDERR_SERVICE")
export class StderrService extends WriteStreamService {
    public constructor(
        @Inject(STDERR_KEY)
        stream: NodeJS.WriteStream
    ) {
        super(stream);
    }
}
