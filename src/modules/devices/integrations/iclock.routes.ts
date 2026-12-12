import express, { Router } from "express";
import { cdataController, deviceCmdController, getRequestController, pingController, postCdataController } from "./iclock.controller";

const router = Router();
router.get("/ping", pingController);
router.get("/cdata", cdataController);
router.get("/getrequest", getRequestController);
router.post("/cdata", express.text({ type: "*/*", limit: "20mb" }), postCdataController);
router.post("/devicecmd", express.text({ type: "*/*", limit: "2mb" }), deviceCmdController);
export default router;
