import React, { useEffect, useRef, useState } from 'react';
import { Editor } from '@tinymce/tinymce-react';
import { useNavigate } from 'react-router-dom';
import AxiosHandle from '../utils/axiosHandle';
import Swal from 'sweetalert2';

const TinyMceEditor: React.FC = () => {
    const editorRef = useRef<any>(null);

    const [isSubmitting, setIsSubmitting] = useState(false); // ✅ Loading state
    const [error, setError] = useState(''); // ✅ Error for validation

    const [content_state, setContent_state] = useState<{
        how_to_play_content: string;
        video_link: string;
    }>({
        how_to_play_content: '',
        video_link: ''
    });

    const navigate = useNavigate();
    const axiosHandle = new AxiosHandle(navigate);

    const fetchData = async () => {
        const response = await axiosHandle.get('admin/get-how-to-play-data', 'how to play', '12');
        if (response?.htmlContent) {
            setContent_state(response.htmlContent);
        }
    };

    const isValidUrl = (url: string) => {
        const pattern = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+$/;
        return pattern.test(url);
    };

    const updateData = async () => {
        const htmlContent = editorRef.current?.getContent() || '';

        if (!isValidUrl(content_state.video_link)) {
            setError('Please enter a valid YouTube URL.');
            return;
        }

        setIsSubmitting(true);
        setError('');

        const payload = {
            ...content_state,
            how_to_play_content: htmlContent
        };

        const response = await axiosHandle.post('admin/add-how-to-play-data', { content_state: payload, accessing: '12' }, 'how to play');

        if (response.success) {
            Swal.fire({
                title: 'Success!',
                text: 'How to play content has been saved.',
                icon: 'success',
                timer: 2000,
                timerProgressBar: true,
                showConfirmButton: false,
            });
        } else {
            Swal.fire({
                title: 'Error!',
                text: 'Unable to save content. Please try again later.',
                icon: 'error',
                confirmButtonText: 'OK',
            });
        }

        setIsSubmitting(false);
    };

    useEffect(() => {
        fetchData();
    }, []);

    return (
        <div className="p-4 bg-white rounded-lg cursor-auto shadow-md w-full mx-auto">
            <h2 className="text-xl font-semibold text-gray-700 mb-4">How To Play Instructions</h2>

            <Editor
                apiKey={import.meta.env.VITE_TINY_MCE_EDITOR_API_KEY}
                onInit={(_, editor) => {
                    editorRef.current = editor;
                }}
                initialValue={content_state?.how_to_play_content || ''}
                onChange={(newContent) => {
                    setContent_state((prev) => ({
                        ...prev,
                        how_to_play_content: newContent
                    }));
                }}
                init={{
                    height: 500,
                    menubar: false,
                    plugins: [
                        'advlist', 'autolink', 'lists', 'link', 'image', 'charmap', 'preview',
                        'anchor', 'searchreplace', 'visualblocks', 'code', 'fullscreen',
                        'insertdatetime', 'media', 'table', 'help', 'wordcount'
                    ],
                    toolbar:
                        'undo redo | formatselect | bold italic underline | forecolor backcolor | ' +
                        'alignleft aligncenter alignright alignjustify | ' +
                        'bullist numlist outdent indent | link image media | code fullscreen help',
                    valid_elements: '*[*]',
                    extended_valid_elements: '*[*]',
                    inline_styles: true,
                    content_style: 'body { font-family:Helvetica,Arial,sans-serif; font-size:14px }'
                }}
            />

            <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">YouTube Video Link</label>
                <input
                    type="text"
                    placeholder="Enter YouTube video URL"
                    value={content_state.video_link || ''}
                    onChange={(e) =>
                        setContent_state((prev) => ({
                            ...prev,
                            video_link: e.target.value
                        }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                {error && <p className="text-red-600 text-sm mt-1">{error}</p>}
            </div>

            <div className="mt-4 flex justify-end">
                <button
                    onClick={updateData}
                    disabled={isSubmitting}
                    className={`flex justify-center items-center gap-2 px-4 py-2 rounded text-white transition duration-150
                        ${isSubmitting
                            ? 'bg-blue-400 cursor-not-allowed'
                            : 'bg-blue-600 hover:bg-blue-700 cursor-pointer'
                        }`}
                >
                    {isSubmitting ? (
                        <>
                            <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                            </svg>
                            Saving...
                        </>
                    ) : (
                        'Save Content'
                    )}
                </button>
            </div>
        </div>
    );
};

export default TinyMceEditor;
