const mongoose = require('mongoose')
const projectService = require('../services/projectService')

function dbReady() { return mongoose.connection && mongoose.connection.readyState === 1 }

async function create(req, res, next) {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' })
    if (!dbReady()) return res.status(503).json({ success: false, message: 'Database not available' })
    const project = await projectService.createProject(req.body, req.user.id)
    res.status(201).json({ success: true, data: { project } })
  } catch (err) { next(err) }
}

async function get(req, res, next) {
  try {
    if (!dbReady()) return res.status(503).json({ success: false, message: 'Database not available' })
    const project = await projectService.getProject(req.params.id)
    if (!project) return res.status(404).json({ success: false, message: 'Not found' })
    res.json({ success: true, data: { project } })
  } catch (err) { next(err) }
}

async function list(req, res, next) {
  try {
    if (!dbReady()) return res.json({ success: true, data: { projects: [] } })
    const page = parseInt(req.query.page || '1', 10)
    const limit = parseInt(req.query.limit || '20', 10)
    const projects = await projectService.listProjects(page, limit)
    res.json({ success: true, data: { projects } })
  } catch (err) { next(err) }
}

async function update(req, res, next) {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' })
    if (!dbReady()) return res.status(503).json({ success: false, message: 'Database not available' })
    const project = await projectService.updateProject(req.params.id, req.body, req.user.id)
    res.json({ success: true, data: { project } })
  } catch (err) { next(err) }
}

async function remove(req, res, next) {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' })
    if (!dbReady()) return res.status(503).json({ success: false, message: 'Database not available' })
    await projectService.deleteProject(req.params.id, req.user.id)
    res.json({ success: true, message: 'Deleted' })
  } catch (err) { next(err) }
}

async function search(req, res, next) {
  try {
    if (!dbReady()) return res.json({ success: true, data: { projects: [] } })
    const q = req.query.q || ''
    const page = parseInt(req.query.page || '1', 10)
    const limit = parseInt(req.query.limit || '20', 10)
    const projects = await projectService.searchProjects(q, page, limit)
    res.json({ success: true, data: { projects } })
  } catch (err) { next(err) }
}

async function trending(req, res, next) {
  try {
    if (!dbReady()) return res.json({ success: true, data: { projects: [] } })
    const limit = parseInt(req.query.limit || '10', 10)
    const projects = await projectService.trendingProjects(limit)
    res.json({ success: true, data: { projects } })
  } catch (err) { next(err) }
}

module.exports = { create, get, list, update, remove, search, trending }
