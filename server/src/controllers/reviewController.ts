import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { store } from '../data/store.js';

export const getReviewsForStation = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const reviews = await store.getReviews(id);
    res.status(200).json({ success: true, reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve reviews.' });
  }
};

export const createReview = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Please log in to submit a review.' });
      return;
    }

    const id = req.params.id as string;
    const { rating, comment, chargingExperience, accessibilityFeedback } = req.body;

    if (!rating || !comment) {
      res.status(400).json({ success: false, message: 'Rating and comment are required.' });
      return;
    }

    const station = await store.getStationById(id);
    if (!station) {
      res.status(404).json({ success: false, message: 'Station not found.' });
      return;
    }

    const newReview = await store.createReview({
      stationId: id,
      userId: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      rating: Number(rating),
      comment,
      chargingExperience: chargingExperience || '',
      accessibilityFeedback: accessibilityFeedback || '',
    });

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully. Thank you for helping the EV community!',
      review: newReview,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to submit review.' });
  }
};

export const getAllReviews = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const reviews = await store.getReviews();
    res.status(200).json({ success: true, reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch reviews.' });
  }
};

export const updateReviewStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { status } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      res.status(400).json({ success: false, message: 'Invalid status. Must be approved or rejected.' });
      return;
    }

    const updated = await store.updateReviewStatus(id, status);
    if (!updated) {
      res.status(404).json({ success: false, message: 'Review not found.' });
      return;
    }

    res.status(200).json({ success: true, message: `Review ${status}.`, review: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update review status.' });
  }
};
