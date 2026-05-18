import { RouterProvider} from 'react-router'
import './App.css'
import { router } from './router/router'
import { CustomCursor } from './components/CustomCursor'

function App() {
  return (
    <>
      <CustomCursor />
      <RouterProvider router={router} />
    </>
  )
}

export default App
