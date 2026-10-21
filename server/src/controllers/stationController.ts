import { Request, Response } from 'express';
import { store } from '../data/store.js';

export const getStations = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      city,
      search,
      connector,
      chargingType,
      powerMin,
      priceMax,
      availability,
      verifiedOnly,
      accessibleOnly,
      sort,
      page,
      limit,
    } = req.query;

    const data = await store.getStations({
      city: city as string,
      search: search as string,
      connector: connector as string,
      chargingType: chargingType as string,
      powerMin: powerMin ? Number(powerMin) : undefined,
      priceMax: priceMax ? Number(priceMax) : undefined,
      availability: availability as string,
      verifiedOnly: verifiedOnly === 'true',
      accessibleOnly: accessibleOnly === 'true',
      sort: sort as string,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 50,
    });

    res.status(200).json({ success: true, ...data });
  } catch (error) {
    console.error('Error fetching stations:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve charging stations.' });
  }
};

export const getStationById = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const station = await store.getStationById(id);

    if (!station) {
      res.status(404).json({ success: false, message: 'Charging station not found.' });
      return;
    }

    res.status(200).json({ success: true, station });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching station details.' });
  }
};

export const createStation = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, operator, address, city, latitude, longitude } = req.body;

    if (!name || !operator || !address || !city || latitude === undefined || longitude === undefined) {
      res.status(400).json({
        success: false,
        message: 'Name, operator, address, city, latitude, and longitude are required.',
      });
      return;
    }

    const station = await store.createStation(req.body);
    res.status(201).json({ success: true, message: 'Station created successfully.', station });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create charging station.' });
  }
};

export const updateStation = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const updated = await store.updateStation(id, req.body);

    if (!updated) {
      res.status(404).json({ success: false, message: 'Charging station not found.' });
      return;
    }

    res.status(200).json({ success: true, message: 'Station updated successfully.', station: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update charging station.' });
  }
};

export const deleteStation = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const deleted = await store.deleteStation(id);

    if (!deleted) {
      res.status(404).json({ success: false, message: 'Station not found or already deleted.' });
      return;
    }

    res.status(200).json({ success: true, message: 'Station deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete charging station.' });
  }
};
