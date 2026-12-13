import type { NextFunction, Request, Response } from 'express';
import * as courseService from '../services/course.service.js';

export async function getCourses(req: Request, res: Response, next: NextFunction) {
  try {
    const courses = await courseService.listCourses(req.user!);
    res.json({ courses });
  } catch (err) {
    next(err);
  }
}

export async function createCourse(req: Request, res: Response, next: NextFunction) {
  try {
    const course = await courseService.createCourse(req.user!.id, req.body);
    res.status(201).json({ course });
  } catch (err) {
    next(err);
  }
}

export async function addUnit(req: Request, res: Response, next: NextFunction) {
  try {
    const unit = await courseService.addCourseUnit(req.user!, String(req.params.id), req.body);
    res.status(201).json({ unit });
  } catch (err) {
    next(err);
  }
}

export async function assignFaculty(req: Request, res: Response, next: NextFunction) {
  try {
    const assignment = await courseService.assignFacultyToCourse(
      String(req.params.id),
      req.body.userId,
      req.body.assignmentRole
    );
    res.status(201).json({ assignment });
  } catch (err) {
    next(err);
  }
}

export async function getCourseCatalog(req: Request, res: Response, next: NextFunction) {
  try {
    const courses = await courseService.listCourseCatalog(req.user!);
    res.json({ courses });
  } catch (err) {
    next(err);
  }
}

export async function joinCourse(req: Request, res: Response, next: NextFunction) {
  try {
    const assignment = await courseService.joinCourse(req.user!, String(req.params.id));
    res.status(201).json({ assignment });
  } catch (err) {
    next(err);
  }
}

export async function removeCourse(req: Request, res: Response, next: NextFunction) {
  try {
    await courseService.deleteCourse(req.user!, String(req.params.id));
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
