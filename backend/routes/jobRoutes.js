const express = require('express');
const router = express.Router();
const {
  createJob,
  getJobs,
  getJobStats,
  getJobById,
  updateJob,
  deleteJob,
} = require('../controllers/jobController');

router.post('/', createJob);
router.get('/', getJobs);
router.get('/stats', getJobStats);
router.get('/:id', getJobById);
router.put('/:id', updateJob);
router.delete('/:id', deleteJob);

module.exports = router;
