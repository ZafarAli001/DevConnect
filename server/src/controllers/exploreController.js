const mongoose = require('mongoose')
const Technology = require('../models/Technology')
const Community = require('../models/Community')
const Project = require('../models/Project')

function dbReady() {
  return mongoose.connection && mongoose.connection.readyState === 1
}

async function trending(req, res, next) {
  try {
    if (!dbReady()) {
      return res.json({ success: true, data: { techs: [], communities: [], projects: [] } })
    }
    const techs = await Technology.find().sort({ rank: 1 }).limit(10).lean()
    const communities = await Community.find().sort({ memberCount: -1 }).limit(10).lean()
    const projects = await Project.find().sort({ stars: -1 }).limit(10).lean()
    res.json({ success: true, data: { techs, communities, projects } })
  } catch (err) { next(err) }
}

async function listCommunities(req, res, next) {
  try {
    if (!dbReady()) return res.json({ success: true, data: { communities: [] } })
    const page = parseInt(req.query.page || '1', 10)
    const limit = parseInt(req.query.limit || '20', 10)
    const skip = (page - 1) * limit
    const list = await Community.find().sort({ memberCount: -1 }).skip(skip).limit(limit).lean()
    res.json({ success: true, data: { communities: list } })
  } catch (err) { next(err) }
}

async function listProjects(req, res, next) {
  try {
    if (!dbReady()) return res.json({ success: true, data: { projects: [] } })
    const page = parseInt(req.query.page || '1', 10)
    const limit = parseInt(req.query.limit || '20', 10)
    const skip = (page - 1) * limit
    const list = await Project.find().sort({ stars: -1 }).skip(skip).limit(limit).lean()
    res.json({ success: true, data: { projects: list } })
  } catch (err) { next(err) }
}

module.exports = { trending, listCommunities, listProjects }
