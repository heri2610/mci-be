import { Request, Response } from "express";
import { GetCdataQuery, PostCdataQuery } from "../../../shared/integrations/zkteco/zkteco.types";
import { iclockService } from "./iclock.service";

function bodyAsString(body: unknown) { return typeof body === "string" ? body : String(body ?? ""); }
function deviceError(res: Response, error: unknown) { console.error("ZK iClock error", error); return res.status(400).type("text/plain").send("NOT OK"); }

export async function pingController(req: Request, res: Response) { try { res.type("text/plain").send(await iclockService.ping(req.query as unknown as { SN: string })); } catch (error) { deviceError(res, error); } }
export async function cdataController(req: Request, res: Response) { try { res.type("text/plain").send(await iclockService.cdata(req.query as unknown as GetCdataQuery)); } catch (error) { deviceError(res, error); } }
export async function getRequestController(req: Request, res: Response) { try { res.type("text/plain").send(await iclockService.getRequest(req.query as unknown as { SN: string; INFO?: string })); } catch (error) { deviceError(res, error); } }
export async function postCdataController(req: Request, res: Response) { try { res.type("text/plain").send(await iclockService.postCdata(req.query as unknown as PostCdataQuery, bodyAsString(req.body))); } catch (error) { deviceError(res, error); } }
export async function deviceCmdController(req: Request, res: Response) { try { res.type("text/plain").send(await iclockService.deviceCmd(req.query as unknown as { SN: string }, bodyAsString(req.body))); } catch (error) { deviceError(res, error); } }
