import { Router, Route } from '@redwoodjs/router'

const Routes = () => {
  return (
    <Router>
      <Route path="/chat" page={ChatPage} name="chat" />
      <Route notfound page={NotFoundPage} />
    </Router>
  )
}

export default Routes