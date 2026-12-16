import {Type, InjectionToken} from "../types";
import {
    ARGS_METADATA,
    PARAMTYPES_METADATA,
    SELF_DECLARED_DEPS_METADATA
} from "../env";


type ParamMeta = {
    token: InjectionToken;
    optional?: boolean;
};

export const getParamTypes = (type: Type): ParamMeta[] => {
    const types: any[] = Reflect.getMetadata(PARAMTYPES_METADATA, type) || [],
          selfTypes: any[] = Reflect.getMetadata(SELF_DECLARED_DEPS_METADATA, type) || [],
          argsMeta: any[] = Reflect.getMetadata(ARGS_METADATA, type) || [];

    return types.map((type, index) => {
        const selfType = selfTypes.find((selfType) => selfType.index === index);

        return {
            ...argsMeta[index] || {},
            token: selfType?.token ?? type
        };
    });
}
