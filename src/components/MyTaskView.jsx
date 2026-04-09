import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMyContext } from '../store/ContextApi';
import { format } from 'date-fns';
import api from '../services/api';
import { FaRegCalendarAlt, FaCheckCircle, FaSpinner, FaRegCircle } from 'react-icons/fa';

export default function MyTaskView() {
    const { currentUser } = useMyContext();
    const navigate = useNavigate();

    const [tasks, setTasks] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchTasks();
    }, [currentUser]);

    const fetchTasks = async () => {
        const currentUserId = currentUser?.id;

        if (!currentUserId) {
            setIsLoading(false);
            return; 
        }

        setIsLoading(true);
        try {
            const response = await api.get(`/task/assignedTo/${currentUserId}`);
            
            const tasksData = response.data.map((task) => ({
                ...task,
                dueDate: task.dueDate 
                    ? format(new Date(task.dueDate), 'MMM dd, yyyy') 
                    : 'No due date'
            }));
            
            setTasks(tasksData);
            setError(null); 
            
        } catch (error) {
            console.error("Error fetching tasks", error);
            setError("Failed to load tasks. Please try again later.");
        } finally {
            setIsLoading(false);
        }
    };

    // Helper to get a nice icon/color based on status
    const getStatusIcon = (status) => {
        switch (status) {
            case 'COMPLETED': return <FaCheckCircle className="text-green-500 mr-2" />;
            case 'IN_PROGRESS': return <FaSpinner className="text-blue-500 mr-2 animate-spin-slow" />;
            default: return <FaRegCircle className="text-gray-400 mr-2" />;
        }
    };

    // Helper for Status Badge colors
    const getStatusBadge = (status) => {
        switch (status) {
            case 'COMPLETED': return 'bg-green-100 text-green-800';
            case 'IN_PROGRESS': return 'bg-blue-100 text-blue-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }
    
    if (!currentUser?.id) {
        return (
            <div className="flex justify-center items-center min-h-[60vh] text-gray-600 font-medium">
                Please log in to view your tasks.
            </div>
        );
    }
    
    if (error) {
        return (
            <div className="flex justify-center items-center min-h-[60vh] text-red-500 font-medium">
                {error}
            </div>
        );
    }

    return (
        // min-h-[calc(100vh-200px)] pushes the footer to the bottom by taking up remaining screen space
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-[calc(100vh-200px)]">
            
            <div className="border-b border-gray-200 pb-5 mb-8">
                <h2 className="text-3xl font-bold text-gray-900 tracking-tight">
                    My Assigned Tasks
                </h2>
                <p className="mt-2 text-sm text-gray-500">
                    Review and manage the tasks currently assigned to your workflow.
                </p>
            </div>

            {tasks.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
                    <p className="text-gray-500 text-lg">No tasks currently assigned to you.</p>
                </div>
            ) : (
                // THE GRID: 1 col on mobile, 2 on medium, 3 on large screens
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {tasks.map((task) => (
                        <div 
                            key={task.id} 
                            className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200 flex flex-col h-full overflow-hidden"
                        >
                            {/* Card Header */}
                            <div className="p-5 flex-grow">
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="text-lg font-bold text-gray-900 line-clamp-2">
                                        {task.name}
                                    </h3>
                                </div>
                                
                                <p className="text-gray-600 text-sm line-clamp-3 mb-4">
                                    {task.description}
                                </p>
                            </div>

                            {/* Card Footer */}
                            <div className="bg-gray-50 px-5 py-4 border-t border-gray-100 flex flex-col gap-3">
                                <div className="flex items-center text-sm font-medium text-gray-700">
                                    {getStatusIcon(task.status)}
                                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getStatusBadge(task.status)}`}>
                                        {task.status.replace('_', ' ')}
                                    </span>
                                </div>
                                
                                {task.dueDate && (
                                    <div className="flex items-center text-sm text-gray-500">
                                        <FaRegCalendarAlt className="mr-2 text-gray-400" />
                                        <span>Due: {task.dueDate}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}