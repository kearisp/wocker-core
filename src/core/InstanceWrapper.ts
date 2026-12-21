import {ModuleWrapper} from "./ModuleWrapper";
import {Type, ProviderType, InjectionToken} from "../types";
import {getParamTypes} from "../utils/getParamTypes";
import {INJECT_TOKEN_METADATA} from "../env";


export class InstanceWrapper<TInput = any> {
    protected _token: InjectionToken<TInput>;
    protected _type?: Type<TInput>;
    protected _instance?: TInput

    public constructor(
        protected readonly module: ModuleWrapper,
        protected readonly provider: ProviderType<TInput>,
    ) {
        const [token, type, instance] = this.normalizeProvider(provider);

        this._token = token;
        this._type = type;
        this._instance = instance;
    }

    public get type() {
        return this._type;
    }

    public get token() {
        return this._token;
    }

    public get instance(): TInput {
        if(!this._instance) {
            if(!this._type) {
                throw new Error("Type not defined");
            }

            const params: any[] = getParamTypes(this._type).map((type) => {
                return this.module.get(type.token, type.optional || false);
            });

            this._instance = new this._type(...params);
        }

        return this._instance;
    }

    public replace(provider: ProviderType<TInput>): void {
        const [token, type, instance] = this.normalizeProvider(provider);

        this._token = token;
        this._type = type;
        this._instance = instance;
    }

    protected normalizeProvider(provider: ProviderType) {
        if(typeof provider === "object") {
            if("provide" in provider && "useValue" in provider) {
                return [provider.provide, null, provider.useValue];
            }

            if("provide" in provider && "useClass" in provider) {
                return [provider.provide, provider.useClass, null];
            }
        }

        return [
            Reflect.getMetadata(INJECT_TOKEN_METADATA, provider) || provider,
            provider,
            null
        ];
    }
}
