
import requireAuth from "../../middlewares/auth.js";

import {
    expect,
    test,
    describe,
    jest,
    beforeEach
} from "@jest/globals";

describe("Testing authentication middleware", () => {

    let req;
    let res;
    let next;

    beforeEach(() => {
        req = {
            headers: {}
        };

        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        next = jest.fn();
    });

    test("Auth header is missing", () => {
        requireAuth(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    });

    test("Bearer prefix is missing", () => {
        req.headers.authorization = "invalid123";

        requireAuth(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    });

    test("Token is empty", () => {
        req.headers.authorization = "Bearer ";

        requireAuth(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    });

    test("Token is invalid", () => {
        req.headers.authorization = "Bearer invalid123";

        requireAuth(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    });

});
