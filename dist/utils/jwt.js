import jwt from "jsonwebtoken";
const createToken = (payload, secret, { expiresIn }) => {
    return jwt.sign(payload, secret, {
        expiresIn,
    });
};
const verifyToken = (token, secret) => {
    return jwt.verify(token, secret);
};
const decodeToken = (token) => {
    return jwt.decode(token);
};
export const jwtUtils = {
    verifyToken,
    decodeToken,
    createToken,
};
//# sourceMappingURL=jwt.js.map