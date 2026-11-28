import {Inject, Injectable} from "../decorators";
import {WriteStreamService} from "./WriteStreamService";
import {STDERR_KEY} from "../env";


@Injectable("CORE_STDERR_SERVICE")
export class StderrService extends WriteStreamService {
    public constructor(
        @Inject(STDERR_KEY)
        stream: NodeJS.WriteStream
    ) {
        super(stream);
    }
}
