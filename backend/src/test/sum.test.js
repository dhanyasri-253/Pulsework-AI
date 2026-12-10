
import sum from "../demo/sum.js";
import { expect, test, describe } from "@jest/globals";

describe("Addition Function Testing", () => {

    test("1 + 2 should equal 3", () => {
        expect(sum(1, 2)).toBe(3);
    });

    test("0 + 1 should equal 1", () => {
        expect(sum(0, 1)).toBe(1);
    });

    test("1 + 0 should equal 1", () => {
        expect(sum(1, 0)).toBe(1);
    });

    test("5 + (-2) should equal 3", () => {
        expect(sum(5, -2)).toBe(3);
    });

    test("(-5) + (-2) should equal -7", () => {
        expect(sum(-5, -2)).toBe(-7);
    });

    test("-5 + 2 should equal -3", () => {
        expect(sum(-5, 2)).toBe(-3);
    });

});
