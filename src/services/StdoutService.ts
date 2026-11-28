import {Inject, Injectable} from "../decorators";
import {STDOUT_KEY} from "../env";
import {WriteStreamService} from "./WriteStreamService";


@Injectable("CORE_STDOUT_SERVICE")
export class StdoutService extends WriteStreamService {
    public constructor(
        @Inject(STDOUT_KEY)
        stream: NodeJS.WriteStream
    ) {
        super(stream);
    }
}
