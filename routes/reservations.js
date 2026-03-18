var express = require('express');
var router = express.Router();
const { default: mongoose } = require('mongoose');

let { checkLogin } = require('../utils/authHandler');
let reservationController = require('../controllers/reservations');

// get all cua user -> GET /reservations/
router.get('/', checkLogin, async function (req, res, next) {
  try {
    let result = await reservationController.getAllOfUser(req.userId);
    res.send(result);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

// get 1 cua user -> GET /reservations/:id
router.get('/:id', checkLogin, async function (req, res, next) {
  try {
    let result = await reservationController.getOneOfUser(req.userId, req.params.id);
    if (!result) {
      return res.status(404).send({ message: 'id not found' });
    }
    res.send(result);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

// reserveACart -> POST /reservations/reserveACart/
// cac ham post (tru cancel) phai de trong transaction
router.post('/reserveACart', checkLogin, async function (req, res, next) {
  let session = await mongoose.startSession();
  session.startTransaction();
  try {
    // o day co the lay danh sach items tu cart cua user
    // de don gian, su dung body giong reserveItems: { items: [ {product, quantity} ] }
    let items = req.body.items;
    let result = await reservationController.reserveItems(req.userId, items, session);
    await session.commitTransaction();
    session.endSession();
    res.send(result);
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    res.status(400).send({ message: err.message });
  }
});

// reserveItems -> POST /reservations/reserveItems/ { body gom list product va quantity }
router.post('/reserveItems', checkLogin, async function (req, res, next) {
  let session = await mongoose.startSession();
  session.startTransaction();
  try {
    let items = req.body.items;
    let result = await reservationController.reserveItems(req.userId, items, session);
    await session.commitTransaction();
    session.endSession();
    res.send(result);
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    res.status(400).send({ message: err.message });
  }
});

// cancelReserve -> POST /reservations/cancelReserve/:id
// theo yeu cau: cancel khong can transaction rieng, nhung de an toan co the su dung session truyen vao
router.post('/cancelReserve/:id', checkLogin, async function (req, res, next) {
  try {
    let result = await reservationController.cancelReservation(req.userId, req.params.id, null);
    res.send(result);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

module.exports = router;

