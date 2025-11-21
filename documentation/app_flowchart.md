flowchart TD
  Start[Start] --> Auth{Authenticated?}
  Auth -->|No| Login[Login or Register]
  Auth -->|Yes| Dashboard[Dashboard]
  Login --> Auth
  Dashboard --> ProjectsList[View Projects]
  Dashboard --> MyTasks[View Tasks Assigned]
  Dashboard --> Settings[Settings]
  ProjectsList --> ProjectDetail[Open Project]
  ProjectDetail --> TaskList[View Tasks]
  ProjectDetail --> CreateTask[Create Task]
  TaskList --> EditTask[Edit Task]
  TaskList --> DeleteTask[Delete Task]