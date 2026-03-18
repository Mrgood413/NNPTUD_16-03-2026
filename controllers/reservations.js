let ReservationModel = require('../schemas/reservations');
let InventoryModel = require('../schemas/inventories');

module.exports = {
    getAllOfUser: async function (userId) {
        return await ReservationModel
            .find({ user: userId })
            .populate({
                path: 'items.product',
                select: 'title price images'
            })
            .sort({ createdAt: -1 });
    },
    getOneOfUser: async function (userId, id) {
        return await ReservationModel
            .findOne({ _id: id, user: userId })
            .populate({
                path: 'items.product',
                select: 'title price images'
            });
    },
    reserveItems: async function (userId, items, session) {
        if (!Array.isArray(items) || items.length === 0) {
            throw new Error('items khong hop le');
        }

        // Kiem tra ton kho truoc
        for (const item of items) {
            let inventory = await InventoryModel.findOne({
                product: item.product
            }).session(session);
            if (!inventory) {
                throw new Error('khong tim thay inventory cho product ' + item.product);
            }
            if (inventory.stock < item.quantity) {
                throw new Error('khong du stock cho product ' + item.product);
            }
        }

        // Cap nhat inventory va tao reservation
        for (const item of items) {
            let inventory = await InventoryModel.findOne({
                product: item.product
            }).session(session);
            inventory.stock -= item.quantity;
            inventory.reserved += item.quantity;
            await inventory.save({ session });
        }

        let newReservation = new ReservationModel({
            user: userId,
            items: items
        });
        await newReservation.save({ session });
        return await newReservation
            .populate({
                path: 'items.product',
                select: 'title price images'
            });
    },
    cancelReservation: async function (userId, id, session) {
        let reservation = await ReservationModel.findOne({
            _id: id,
            user: userId,
            status: 'PENDING'
        }).session(session);
        if (!reservation) {
            throw new Error('reservation khong ton tai hoac da duoc xu ly');
        }

        // Tra lai ton kho
        for (const item of reservation.items) {
            let inventory = await InventoryModel.findOne({
                product: item.product
            }).session(session);
            if (!inventory) continue;
            inventory.stock += item.quantity;
            inventory.reserved = Math.max(0, inventory.reserved - item.quantity);
            await inventory.save({ session });
        }

        reservation.status = 'CANCELLED';
        await reservation.save({ session });
        return await reservation
            .populate({
                path: 'items.product',
                select: 'title price images'
            });
    }
}

