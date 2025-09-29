import React from 'react';

const Loader = () => {
  return (
    <div className="flex items-center justify-center w-full h-full">
      <div
        className="animate-spin rounded-full h-10 w-10 border-4 border-solid border-[#2A5BD7] border-t-transparent"
        role="status"
      />
    </div>
  );
};

export default Loader;
