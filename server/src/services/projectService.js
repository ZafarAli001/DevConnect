const projectRepo = require('../repositories/projectRepository')

async function createProject(payload, creatorId) {
  const project = await projectRepo.create({ ...payload, ownerId: creatorId })
  return project
}

async function getProject(id) {
  return projectRepo.findById(id)
}

async function listProjects(page, limit) {
  return projectRepo.list(page, limit)
}

async function updateProject(id, patch, userId) {
  const project = await projectRepo.findById(id)
  if (project.ownerId !== userId) throw { status: 403, message: 'Not authorized' }
  return projectRepo.update(id, patch)
}

async function deleteProject(id, userId) {
  const project = await projectRepo.findById(id)
  if (project.ownerId !== userId) throw { status: 403, message: 'Not authorized' }
  return projectRepo.remove(id)
}

async function searchProjects(q, page, limit) {
  return projectRepo.search(q, page, limit)
}

async function trendingProjects(limit) {
  return projectRepo.trending(limit)
}

module.exports = { createProject, getProject, listProjects, updateProject, deleteProject, searchProjects, trendingProjects }
