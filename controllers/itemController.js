const mongoose = require("mongoose");
const { Item, categoryList, departmentList } = require("../models/Item");

const buildSearchQuery = (query) => {
  const {
    q,
    category,
    department,
    status,
    approvalStatus,
    date,
    fromDate,
    toDate,
  } = query;
  const mongoQuery = {};

  if (q) {
    mongoQuery.$or = [
      { title: { $regex: q, $options: "i" } },
      { description: { $regex: q, $options: "i" } },
      { location: { $regex: q, $options: "i" } },
    ];
  }
  if (category) {
    mongoQuery.category = category;
  }
  if (department) {
    mongoQuery.department = department;
  }
  if (status) {
    mongoQuery.status = status;
  }
  if (approvalStatus) {
    mongoQuery.approvalStatus = approvalStatus;
  }

  if (date || fromDate || toDate) {
    mongoQuery.createdAt = {};
    if (date) {
      const start = new Date(date);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      mongoQuery.createdAt.$gte = start;
      mongoQuery.createdAt.$lte = end;
    }
    if (fromDate) {
      mongoQuery.createdAt.$gte = new Date(fromDate);
    }
    if (toDate) {
      const end = new Date(toDate);
      end.setHours(23, 59, 59, 999);
      mongoQuery.createdAt.$lte = end;
    }
  }

  return mongoQuery;
};

const sanitizePayload = (payload) => {
  const allowed = [
    "title",
    "description",
    "category",
    "status",
    "department",
    "location",
    "eventDate",
    "imageUrl",
    "contactInfo",
    "approvalStatus",
  ];
  return allowed.reduce((acc, key) => {
    if (Object.prototype.hasOwnProperty.call(payload, key)) {
      acc[key] = payload[key];
    }
    return acc;
  }, {});
};

const createItem = async (req, res, next, statusType) => {
  try {
    const payload = sanitizePayload(req.body);
    payload.status = statusType;
    payload.approvalStatus = "pending";

    const item = await Item.create(payload);
    return res.status(201).json(item);
  } catch (error) {
    return next(error);
  }
};

const createLostItem = async (req, res, next) => {
  return createItem(req, res, next, "lost");
};

const createFoundItem = async (req, res, next) => {
  return createItem(req, res, next, "found");
};

const getItems = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page || "1", 10), 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit || "9", 10), 1), 30);
    const skip = (page - 1) * limit;
    const sortBy = req.query.sortBy || "createdAt";
    const order = req.query.order === "asc" ? 1 : -1;
    const query = buildSearchQuery(req.query);

    const [items, total] = await Promise.all([
      Item.find(query).sort({ [sortBy]: order }).skip(skip).limit(limit),
      Item.countDocuments(query),
    ]);

    return res.status(200).json({
      data: items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    return next(error);
  }
};

const getItemById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Item not found" });
    }
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }
    return res.status(200).json(item);
  } catch (error) {
    return next(error);
  }
};

const updateItem = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Item not found" });
    }
    const payload = sanitizePayload(req.body);
    const updated = await Item.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ message: "Item not found" });
    }
    return res.status(200).json(updated);
  } catch (error) {
    return next(error);
  }
};

const deleteItem = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Item not found" });
    }
    const deleted = await Item.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Item not found" });
    }
    return res.status(200).json({ message: "Item deleted successfully" });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createLostItem,
  createFoundItem,
  getItems,
  getItemById,
  updateItem,
  deleteItem,
  getMeta: (_req, res) =>
    res.status(200).json({
      categories: categoryList,
      departments: departmentList,
      statuses: ["lost", "found", "claimed"],
      approvalStatuses: ["pending", "approved", "rejected"],
    }),
};
