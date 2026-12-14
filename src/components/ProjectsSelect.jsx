function ProjectsSelect({ projects, value, selectProject }) {
  if (!projects?.length) return null;
  return (
    <select
      className="select project-select"
      name="project-select-opt"
      aria-label="Song to record into"
      value={value}
      onChange={(e) => selectProject(e.target.value)}
    >
      <option value="">Choose a song…</option>
      {projects.map((project) => (
        <option key={project.id} value={project.id}>{project.title || "Untitled song"}</option>
      ))}
    </select>
  );
}
export default ProjectsSelect;
