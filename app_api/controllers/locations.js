const mongoose = require('mongoose');
const Loc = mongoose.model('Location');

const locationsListByDistance = async (req, res) => {
  const lng = parseFloat(req.query.lng);
  const lat = parseFloat(req.query.lat);
  const maxDistance = parseFloat(req.query.maxDistance) || 20000; // 기본값 20km

  if ((!lng && lng !== 0) || (!lat && lat !== 0)) {
    return res.status(404).json({ "message": "lng and lat query parameters are required" });
  }

  try {
    const locations = await Loc.aggregate([
      {
        $geoNear: {
          near: {
            type: "Point",
            coordinates: [lng, lat]
          },
          distanceField: "distance", // 계산된 거리가 이 필드에 저장됩니다.
          maxDistance: maxDistance,
          spherical: true
          // m 단위로 계산됩니다.
        }
      }
    ]);

    if (!locations || locations.length === 0) {
      return res.status(404).json({ "message": "locations not found" });
    }

    res.status(200).json(locations);
  } catch (err) {
    console.error(err); // 에러 디버깅을 위해 로그 출력
    res.status(404).json(err);
  }
};

const locationsCreate = async (req, res) => {
  try {
    const location = await Loc.create({
      name: req.body.name,
      address: req.body.address,
      facilities: req.body.facilities.split(','),
      coords: {
        type: "Point",
        coordinates: [parseFloat(req.body.lng), parseFloat(req.body.lat)]
      },
      openingTimes: [{
        days: req.body.days1,
        opening: req.body.opening1,
        closing: req.body.closing1,
        closed: req.body.closed1 === 'true',
      }, {
        days: req.body.days2,
        opening: req.body.opening2,
        closing: req.body.closing2,
        closed: req.body.closed2 === 'true',
      }]
    });
    res.status(201).json(location);
  } catch (err) {
    res.status(400).json(err);
  }
};

const locationsReadOne = async (req, res) => {
  try {
    const location = await Loc.findById(req.params.locationid).exec();
    if (!location) {
      return res.status(404).json({ "message": "location not found" });
    }
    res.status(200).json(location);
  } catch (err) {
    res.status(404).json(err);
  }
};

const locationsUpdateOne = async (req, res) => {
  const { locationid } = req.params;
  try {
    const location = await Loc.findById(locationid).exec();
    if (!location) {
      return res.status(404).json({ "message": "locationid not found" });
    }
    location.name = req.body.name;
    location.address = req.body.address;
    location.facilities = req.body.facilities.split(',');
    location.coords = {
      type: "Point",
      coordinates: [parseFloat(req.body.lng), parseFloat(req.body.lat)]
    };

    await location.save();
    res.status(200).json(location);
  } catch (err) {
    res.status(400).json(err);
  }
};

const locationsDeleteOne = async (req, res) => {
  const { locationid } = req.params;
  if (locationid) {
    try {
      const location = await Loc.findByIdAndRemove(locationid).exec();
      if (!location) {
        return res.status(404).json({ "message": "locationid not found" });
      }
      res.status(204).json(null);
    } catch (err) {
      res.status(404).json(err);
    }
  } else {
    res.status(404).json({ "message": "No locationid" });
  }
};

module.exports = {
  locationsListByDistance,
  locationsCreate,
  locationsReadOne,
  locationsUpdateOne,
  locationsDeleteOne
};