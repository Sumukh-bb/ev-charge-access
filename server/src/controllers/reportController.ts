import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { store } from '../data/store.js';

export const createReport = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { stationId, stationName, reporterEmail, reportType, description } = req.body;

    if (!description || !reportType) {
      res.status(400).json({ success: false, message: 'Report type and description are required.' });
      return;
    }

    const report = await store.createReport({
      stationId,
      stationName,
      reporterId: req.user?._id || null,
      reporterEmail: req.user?.email || reporterEmail || 'anonymous@evchargeaccess.in',
      reportType,
      description,
    });

    res.status(201).json({
      success: true,
      message: 'Community report submitted successfully. Our verification team will review this notice.',
      report,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to submit report.' });
  }
};

export const getReports = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status } = req.query;
    const reports = await store.getReports(status as string);
    res.status(200).json({ success: true, reports });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve reports.' });
  }
};

export const updateReport = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { status, adminNotes } = req.body;

    const updated = await store.updateReport(id, {
      ...(status && { status }),
      ...(adminNotes !== undefined && { adminNotes }),
    });

    if (!updated) {
      res.status(404).json({ success: false, message: 'Report not found.' });
      return;
    }

    res.status(200).json({ success: true, message: 'Report updated.', report: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update report.' });
  }
};
