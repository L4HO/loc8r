const mongoose = require('mongoose');
const Loc = mongoose.model('Location');

const doAddReview = async (req, res, location) => {
  if (!location) {
    return res.status(404).json({ "message": "location not found" });
  }
  
  const { author, rating, reviewText } = req.body;
  location.reviews.push({
    author,
    rating,
    reviewText
  });

  try {
    await location.save();
    const thisReview = location.reviews.slice(-1).pop();
    res.status(201).json(thisReview);
  } catch (err) {
    res.status(400).json(err);
  }
};

const reviewsCreate = async (req, res) => {
  const locationid = req.params.locationid;
  if (locationid) {
    try {
      const location = await Loc.findById(locationid).select('reviews').exec();
      await doAddReview(req, res, location);
    } catch (err) {
      res.status(400).json(err);
    }
  } else {
    res.status(404).json({ "message": "Not found, locationid required" });
  }
};

const reviewsReadOne = async (req, res) => {
  try {
    const location = await Loc.findById(req.params.locationid).select('reviews').exec();
    
    if (!location) {
      return res.status(404).json({ "message": "location not found" });
    }
    if (!location.reviews || location.reviews.length === 0) {
      return res.status(404).json({ "message": "No reviews found" });
    }

    const review = location.reviews.id(req.params.reviewid);
    if (!review) {
      return res.status(404).json({ "message": "review not found" });
    }

    const response = {
      location: {
        name: location.name,
        id: req.params.locationid
      },
      review
    };
    res.status(200).json(response);
  } catch (err) {
    res.status(400).json(err);
  }
};

const reviewsUpdateOne = async (req, res) => {
  if (!req.params.locationid || !req.params.reviewid) {
    return res.status(404).json({ "message": "Not found, locationid and reviewid are both required" });
  }
  
  try {
    const location = await Loc.findById(req.params.locationid).select('reviews').exec();
    if (!location) {
      return res.status(404).json({ "message": "location not found" });
    }
    if (!location.reviews || location.reviews.length === 0) {
      return res.status(404).json({ "message": "No reviews found" });
    }

    const thisReview = location.reviews.id(req.params.reviewid);
    if (!thisReview) {
      return res.status(404).json({ "message": "review not found" });
    }

    thisReview.author = req.body.author;
    thisReview.rating = req.body.rating;
    thisReview.reviewText = req.body.reviewText;

    await location.save();
    res.status(200).json(thisReview);
  } catch (err) {
    res.status(400).json(err);
  }
};

const reviewsDeleteOne = async (req, res) => {
  const { locationid, reviewid } = req.params;
  if (!locationid || !reviewid) {
    return res.status(404).json({ "message": "Not found, locationid and reviewid are both required" });
  }

  try {
    const location = await Loc.findById(locationid).select('reviews').exec();
    if (!location) {
      return res.status(404).json({ "message": "location not found" });
    }
    if (!location.reviews || location.reviews.length === 0) {
      return res.status(404).json({ "message": "No reviews found" });
    }

    const thisReview = location.reviews.id(reviewid);
    if (!thisReview) {
      return res.status(404).json({ "message": "review not found" });
    }
    
    thisReview.remove(); 
    
    await location.save();
    res.status(204).json(null);
  } catch (err) {
    res.status(400).json(err);
  }
};

module.exports = {
  reviewsCreate,
  reviewsReadOne,
  reviewsUpdateOne,
  reviewsDeleteOne
};