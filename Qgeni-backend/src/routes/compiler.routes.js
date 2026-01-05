import express from 'express'
import { authenticate } from '../middleware/auth.js'
import { compilerController } from '../controllers/compiler.controller.js'

const router = express.Router()

router.post('/runCode', authenticate, compilerController.runCode);
router.get('/programLanguage', authenticate, compilerController.programLanguage);


export default router