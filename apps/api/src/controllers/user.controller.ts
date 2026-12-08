import type { NextFunction, Request, Response } from 'express';
import * as userService from '../services/user.service.js';

export async function getUsers(_req: Request, res: Response, next: NextFunction) {
  try {
    const users = await userService.listUsers();
    res.json({ users });
  } catch (err) {
    next(err);
  }
}

export async function changeUserRole(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await userService.updateUserRole(String(req.params.id), req.body.role);
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

export async function changeUserStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await userService.updateUserStatus(String(req.params.id), req.body.active);
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

export async function getDepartments(_req: Request, res: Response, next: NextFunction) {
  try {
    const departments = await userService.listDepartments();
    res.json({ departments });
  } catch (err) {
    next(err);
  }
}

export async function createDepartment(req: Request, res: Response, next: NextFunction) {
  try {
    const department = await userService.createDepartment(req.body.code, req.body.name);
    res.status(201).json({ department });
  } catch (err) {
    next(err);
  }
}
