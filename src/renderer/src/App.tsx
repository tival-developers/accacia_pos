// import { PinPad } from './components/auth/pinPad'
// import { Layout } from './components/layout'
// import { useAuthStore } from './hooks/authStore'

// const App = () => {
//   const { currentUser } = useAuthStore()
//   if (!currentUser) {
//     return <PinPad />
//   }

//   return <Layout />
  
// }

// export default App


import { PinPad } from './components/auth/pinPad';
import { Layout } from './components/layout';
import LicenseGuard from './components/license';
import { useAuthStore } from './hooks/authStore';

const App = () => {
  // Select the state directly. No <AuthState> needed here.
  const currentUser = useAuthStore((state) => state.currentUser);

  return (
    // Ensure LicenseGuard is imported correctly as a Component
    <LicenseGuard>
      {!currentUser ? <PinPad /> : <Layout />}
    </LicenseGuard>
  );
};

export default App;