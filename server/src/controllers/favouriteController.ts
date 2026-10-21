import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { store } from '../data/store.js';

export const getFavourites = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const user = await store.findUserById(req.user._id);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    const favouriteStations = [];
    for (const stationId of user.favourites) {
      const station = await store.getStationById(stationId);
      if (station) {
        favouriteStations.push(station);
      }
    }

    res.status(200).json({ success: true, favourites: favouriteStations, ids: user.favourites });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error retrieving favourite stations.' });
  }
};

export const addFavourite = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const stationId = req.params.stationId as string;
    const user = await store.findUserById(req.user._id);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    if (!user.favourites.includes(stationId)) {
      user.favourites.push(stationId);
      await store.updateUser(user._id, { favourites: user.favourites });
    }

    res.status(200).json({
      success: true,
      message: 'Station added to favourites.',
      favourites: user.favourites,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add favourite.' });
  }
};

export const removeFavourite = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const stationId = req.params.stationId as string;
    const user = await store.findUserById(req.user._id);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    user.favourites = user.favourites.filter((id) => id !== stationId);
    await store.updateUser(user._id, { favourites: user.favourites });

    res.status(200).json({
      success: true,
      message: 'Station removed from favourites.',
      favourites: user.favourites,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to remove favourite.' });
  }
};
