const Job = require('../models/Job');

const ALLOWED_STATUSES = ['Applied', 'Interview', 'Selected', 'Rejected'];
const ALLOWED_PRIORITIES = ['Low', 'Medium', 'High'];
const ALLOWED_FIELDS = [
  'company',
  'role',
  'status',
  'priority',
  'location',
  'jobUrl',
  'appliedDate',
  'interviewDate',
  'notes',
];

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const pickJobFields = (body = {}) => {
  const data = {};
  for (const field of ALLOWED_FIELDS) {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  }
  if (data.interviewDate === '') {
    data.interviewDate = null;
  }
  if (data.appliedDate === '') {
    delete data.appliedDate;
  }
  return data;
};

exports.createJob = async (req, res, next) => {
  try {
    const payload = pickJobFields(req.body);
    if (payload.status === '') delete payload.status;
    if (payload.priority === '') delete payload.priority;

    const job = await Job.create(payload);
    res.status(201).json(job);
  } catch (err) {
    next(err);
  }
};

exports.getJobs = async (req, res, next) => {
  try {
    const filter = {};
    const { status, priority, search, sort } = req.query;

    if (status && ALLOWED_STATUSES.includes(status)) {
      filter.status = status;
    }

    if (priority && ALLOWED_PRIORITIES.includes(priority)) {
      filter.priority = priority;
    }

    if (search && search.trim()) {
      const safeQuery = escapeRegex(search.trim());
      filter.$or = [
        { company: { $regex: safeQuery, $options: 'i' } },
        { role: { $regex: safeQuery, $options: 'i' } },
        { location: { $regex: safeQuery, $options: 'i' } },
      ];
    }

    if (sort === 'interview') {
      const jobs = await Job.aggregate([
        { $match: filter },
        {
          $addFields: {
            hasInterviewDate: {
              $cond: [{ $ifNull: ['$interviewDate', false] }, 0, 1],
            },
          },
        },
        { $sort: { hasInterviewDate: 1, interviewDate: 1, createdAt: -1 } },
        { $project: { hasInterviewDate: 0 } },
      ]);
      return res.json(jobs);
    }

    let query = Job.find(filter);

    switch (sort) {
      case 'oldest':
        query = query.sort({ createdAt: 1 });
        break;
      case 'company':
        query = query
          .collation({ locale: 'en', strength: 2 })
          .sort({ company: 1, createdAt: -1 });
        break;
      case 'newest':
      default:
        query = query.sort({ createdAt: -1 });
        break;
    }

    const jobs = await query;
    res.json(jobs);
  } catch (err) {
    next(err);
  }
};

exports.getJobStats = async (req, res, next) => {
  try {
    const grouped = await Job.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const stats = {
      Total: 0,
      Applied: 0,
      Interview: 0,
      Selected: 0,
      Rejected: 0,
    };

    for (const item of grouped) {
      if (Object.prototype.hasOwnProperty.call(stats, item._id)) {
        stats[item._id] = item.count;
      }
      stats.Total += item.count;
    }

    res.json(stats);
  } catch (err) {
    next(err);
  }
};

exports.getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch (err) {
    next(err);
  }
};

exports.updateJob = async (req, res, next) => {
  try {
    const payload = pickJobFields(req.body);
    const job = await Job.findByIdAndUpdate(req.params.id, payload, {
      returnDocument: 'after',
      runValidators: true,
    });
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch (err) {
    next(err);
  }
};

exports.deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json({ message: 'Job deleted' });
  } catch (err) {
    next(err);
  }
};
