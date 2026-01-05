// import { userService } from '../services/user.service.js';
import { compilerService } from '../services/compiler.service.js'


export const compilerController = {
    /**
     * @route   POST /me/heartbeat
     * @desc    Update user activity
     * @access  Private
     */
    async runCode(req, res) {
        try {
            const { language, version, code, stdin = "", args = [] } = req.body;
            const output = await compilerService.returnCodeOutput(language, version, code, stdin, args, res)
            return res.status(200).json({
                message: "Output send successfully",
                output,
            });
        } catch (err) {
            console.error("Error /run", err);
            res.status(500).json({
                error: "internal server error",
                details: String(err),
            });
        }
    },
    async programLanguage(req, res, next) {
        try {
            // const ipAddress = req.ip || req.connection.remoteAddress;

            const res = await fetch('https://emkc.org/api/v2/piston/runtimes', {
                method: "GET",
                headers: {
                    "Content-Type": "application/json"
                }
            })
            const response = await res.json()
            const runtimes = response.data;

            return res.json(runtimes);
        } catch (error) {
            next(error);
        }
    },
};
