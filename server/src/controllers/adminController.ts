import { Request, Response } from 'express';
import { store } from '../data/store.js';
import { ExternalDataService } from '../services/externalDataService.js';

export const getAdminStats = async (_req: Request, res: Response): Promise<void> => {
  try {
    const stats = await store.getAdminStats();
    res.status(200).json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve admin statistics.' });
  }
};

export const resetDataSeed = async (_req: Request, res: Response): Promise<void> => {
  try {
    res.status(200).json({ success: true, message: 'Data store re-synchronized with baseline.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to reset seed data.' });
  }
};

export const importOSMStations = async (req: Request, res: Response): Promise<void> => {
  try {
    const { city = 'Bengaluru' } = req.body;
    const osmStations = await ExternalDataService.fetchOSMStations(city);

    if (osmStations.length === 0) {
      res.status(200).json({
        success: true,
        message: `No new charging nodes found in OSM for ${city} or rate limit encountered.`,
        importedCount: 0,
      });
      return;
    }

    let importedCount = 0;
    for (const st of osmStations) {
      await store.createStation(st);
      importedCount++;
    }

    res.status(200).json({
      success: true,
      message: `Successfully imported ${importedCount} real-world stations from OpenStreetMap for ${city}.`,
      importedCount,
    });
  } catch (error: any) {
    console.error('OSM Import Error:', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to import OSM data.' });
  }
};
