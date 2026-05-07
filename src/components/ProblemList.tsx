import React from 'react';
import type { ProblemConfig } from '../types';

interface ProblemListProps {
  problems: ProblemConfig[];
  currentProblemId: string | null;
  onSelectProblem: (problem: ProblemConfig) => void;
  className?: string;
}

export const ProblemList: React.FC<ProblemListProps> = ({
  problems,
  currentProblemId,
  onSelectProblem,
  className = ''
}) => {
  return (
    <div className={`bg-white rounded-lg shadow-lg overflow-hidden ${className}`}>
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 px-6 py-4">
        <h2 className="text-white text-xl font-bold flex items-center gap-2">
          <span>📚</span>
          算法题目列表
        </h2>
      </div>
      <div className="p-4">
        <div className="space-y-2">
          {problems.map((problem) => (
            <button
              key={problem.id}
              onClick={() => onSelectProblem(problem)}
              className={`w-full text-left p-4 rounded-lg transition-all duration-200 ${
                currentProblemId === problem.id
                  ? 'bg-blue-100 border-2 border-blue-500 shadow-md'
                  : 'bg-gray-50 hover:bg-blue-50 border-2 border-transparent hover:border-blue-300'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-bold text-gray-800 text-lg mb-1">
                    {problem.title}
                  </h3>
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {problem.description}
                  </p>
                </div>
                <span className="text-2xl ml-3">
                  {problem.dataType === 'array' && '📊'}
                  {problem.dataType === 'linkedlist' && '🔗'}
                  {problem.dataType === 'binarytree' && '🌳'}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
