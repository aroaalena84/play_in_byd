// import React, { createContext, useContext, useState } from 'react';
// import type { ReactNode } from 'react';

// type GlobalContextType = {
//   userAccess_array_state_context: string[];
//   setUserAccess_array_state_context: React.Dispatch<React.SetStateAction<string[]>>;
// };

// const GlobalContext = createContext<GlobalContextType | undefined>(undefined);

// export const GlobalProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
//   const [userAccess_array_state_context, setUserAccess_array_state_context] = useState<string[]>(['10000000']);

//   return (
//     <GlobalContext.Provider value={{ userAccess_array_state_context, setUserAccess_array_state_context }}>
//       {children}
//     </GlobalContext.Provider>
//   );
// };

// export const useGlobalContext = () => {
//   const context = useContext(GlobalContext);
//   if (!context) {
//     throw new Error('useGlobalContext must be used within a GlobalProvider');
//   }
//   return context;
// };



import React, { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

type GlobalContextType = {
  userAccess_array_state_context: string[];
  setUserAccess_array_state_context: React.Dispatch<React.SetStateAction<string[]>>;

  selectedstatus: string;
  setSelectedstatus: React.Dispatch<React.SetStateAction<string>>;

  adminUserName: string; // show admin username in navbar
  setAdminUserName: React.Dispatch<React.SetStateAction<string>>;

  adminRole: string; // show admin role in navbar
  setAdminRole: React.Dispatch<React.SetStateAction<string>>;
};

const GlobalContext = createContext<GlobalContextType | undefined>(undefined);

export const GlobalProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [userAccess_array_state_context, setUserAccess_array_state_context] = useState<string[]>(['']);
  const [selectedstatus, setSelectedstatus] = useState<string>('All'); // ✅ new state added

  const [adminUserName, setAdminUserName] = useState<string>(''); // ✅ new state added
  const [adminRole, setAdminRole] = useState<string>(''); // ✅ new state added

  return (
    <GlobalContext.Provider
      value={{
        userAccess_array_state_context,
        setUserAccess_array_state_context,
        selectedstatus,
        setSelectedstatus,
        adminUserName,
        setAdminUserName,
        adminRole,
        setAdminRole
      }}
    >
      {children}
    </GlobalContext.Provider>
  );
};

export const useGlobalContext = () => {
  const context = useContext(GlobalContext);
  if (!context) {
    throw new Error('useGlobalContext must be used within a GlobalProvider');
  }
  return context;
};
