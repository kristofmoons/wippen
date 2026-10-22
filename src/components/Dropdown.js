import React from 'react';

const Dropdown = ({ title, players, selectedPlayer, onChange, className, id }) => {
  return (
    <div className="form-group">
      <label htmlFor={id}>{title}</label>
      <select
        id={id}
        className={`form-control ${className || ''}`}
        value={selectedPlayer || ''}
        onChange={onChange}
      >
        <option value="">Selecteer...</option>
        {players.map((player) => (
          <option key={player.name} value={player.name}>
            {player.name}
          </option>
        ))}
      </select>
    </div>
  );
};

export default Dropdown;