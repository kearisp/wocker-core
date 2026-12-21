import {describe, it, expect} from "@jest/globals";
import {Injectable, Optional, Inject} from "../decorators";
import {getParamTypes} from "./getParamTypes";


describe("getParamTypes", (): void => {
    @Injectable()
    class DependencyService {}

    @Injectable()
    class OtherDependencyService {}

    it("should return empty array when class has no metadata", (): void => {
        class PlainService {}

        expect(getParamTypes(PlainService)).toEqual([]);
    });

    it("should return empty array for constructor without params", (): void => {
        @Injectable()
        class TestService {}

        expect(getParamTypes(TestService)).toEqual([]);
    });

    it("should return design param types as tokens", (): void => {
        @Injectable()
        class TestService {
            public constructor(
                protected readonly dependency: DependencyService,
                protected readonly otherDependency: OtherDependencyService
            ) {}
        }

        expect(getParamTypes(TestService)).toEqual([
            {token: DependencyService},
            {token: OtherDependencyService}
        ]);
    });

    it("should replace token with the one declared by @Inject", (): void => {
        @Injectable()
        class TestService {
            public constructor(
                protected readonly dependency: DependencyService,
                @Inject("TEST")
                protected readonly test: any
            ) {}
        }

        expect(getParamTypes(TestService)).toEqual([
            {token: DependencyService},
            {token: "TEST"}
        ]);
    });

    it("should support symbol and class tokens in @Inject", (): void => {
        const SYMBOL_TOKEN = Symbol("TEST");

        @Injectable()
        class TestService {
            public constructor(
                @Inject(SYMBOL_TOKEN)
                protected readonly test: any,
                @Inject(OtherDependencyService)
                protected readonly dependency: DependencyService
            ) {}
        }

        expect(getParamTypes(TestService)).toEqual([
            {token: SYMBOL_TOKEN},
            {token: OtherDependencyService}
        ]);
    });

    it("should fall back to design param type when @Inject has no token", (): void => {
        @Injectable()
        class TestService {
            public constructor(
                @Inject()
                protected readonly dependency: DependencyService
            ) {}
        }

        expect(getParamTypes(TestService)).toEqual([
            {token: DependencyService}
        ]);
    });

    it("should mark params decorated with @Optional", (): void => {
        @Injectable()
        class TestService {
            public constructor(
                @Optional()
                protected readonly dependency: DependencyService,
                protected readonly otherDependency: OtherDependencyService
            ) {}
        }

        const types = getParamTypes(TestService);

        expect(types).toEqual([
            {token: DependencyService, optional: true},
            {token: OtherDependencyService}
        ]);
        expect(types[1]).not.toHaveProperty("optional");
    });

    it("should combine @Optional and @Inject on the same param", (): void => {
        @Injectable()
        class TestService {
            public constructor(
                @Optional()
                protected readonly dependency: DependencyService,
                @Optional()
                @Inject("TEST")
                protected readonly test: any
            ) {}
        }

        expect(getParamTypes(TestService)).toEqual([
            {token: DependencyService, optional: true},
            {token: "TEST", optional: true}
        ]);
    });

    it("should map @Inject tokens by param index regardless of declaration order", (): void => {
        @Injectable()
        class TestService {
            public constructor(
                @Inject("FIRST")
                protected readonly first: any,
                protected readonly dependency: DependencyService,
                @Inject("THIRD")
                protected readonly third: any
            ) {}
        }

        expect(getParamTypes(TestService)).toEqual([
            {token: "FIRST"},
            {token: DependencyService},
            {token: "THIRD"}
        ]);
    });

    it("should not leak metadata between classes", (): void => {
        @Injectable()
        class FirstService {
            public constructor(
                @Optional()
                @Inject("FIRST")
                protected readonly first: any
            ) {}
        }

        @Injectable()
        class SecondService {
            public constructor(
                protected readonly dependency: DependencyService
            ) {}
        }

        expect(getParamTypes(FirstService)).toEqual([{token: "FIRST", optional: true}]);
        expect(getParamTypes(SecondService)).toEqual([{token: DependencyService}]);
    });
});
