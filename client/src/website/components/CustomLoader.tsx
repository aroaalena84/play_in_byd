import React from 'react';

interface CustomLoaderProps {
    height?: string;
}

const CustomLoader: React.FC<CustomLoaderProps> = ({ height }) => {
    return (
        <div className="flex justify-center items-center w-full h-full" style={height ? { height } : undefined}>
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
    );
};

export default CustomLoader;
