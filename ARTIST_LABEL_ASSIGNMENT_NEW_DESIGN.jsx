// NEW ARTIST LABEL ASSIGNMENT SECTION - Horizontal Form Design
// Replace lines 268-360 in MasterData.jsx with this code

{/* Artist Label Assignments Section */ }
<div className="master-data-card glass-card-elevated" style={{ gridColumn: '1 / -1' }}>
    <div className="card-header">
        <div className="header-content">
            <Users size={24} className="header-icon" />
            <div>
                <h2>Assign Labels to Artists</h2>
                <p>Set default labels for artist song uploads</p>
            </div>
        </div>
    </div>

    {/* Horizontal Assignment Form */}
    <div className="assignment-form-horizontal">
        <div className="form-group-horizontal">
            <label className="form-label-horizontal">Select Artist</label>
            <select
                className="form-select-horizontal"
                value={selectedArtistForAssignment}
                onChange={(e) => setSelectedArtistForAssignment(e.target.value)}
            >
                <option value="">Choose an artist...</option>
                {artists.map((artist) => (
                    <option key={artist.uid} value={artist.uid}>
                        {artist.name} ({artist.email})
                    </option>
                ))}
            </select>
        </div>

        <div className="form-group-horizontal">
            <label className="form-label-horizontal">Select Label</label>
            <select
                className="form-select-horizontal"
                value={selectedLabelForAssignment}
                onChange={(e) => setSelectedLabelForAssignment(e.target.value)}
            >
                <option value="">Choose a label...</option>
                {labels.map((label) => (
                    <option key={label} value={label}>
                        {label}
                    </option>
                ))}
            </select>
        </div>

        <button
            className="btn-assign-horizontal"
            onClick={handleAssignLabel}
            disabled={!selectedArtistForAssignment || !selectedLabelForAssignment}
        >
            <Tag size={18} />
            Assign Label
        </button>
    </div>

    {/* Assignments List */}
    <div className="assignments-list-section">
        <div className="assignments-header">
            <h3>Current Assignments</h3>
            <span className="assignments-count">
                {Object.keys(artistLabelAssignments).length} artists assigned
            </span>
        </div>

        <div className="assignments-grid">
            {artists.length === 0 ? (
                <div className="empty-state">
                    <p style={{ fontSize: '1.125rem', marginBottom: '1rem' }}>No artists found</p>
                    <p style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.5)' }}>
                        Artists will appear here once they register
                    </p>
                </div>
            ) : Object.keys(artistLabelAssignments).length === 0 ? (
                <div className="empty-state">
                    <p style={{ fontSize: '1.125rem', marginBottom: '1rem' }}>No labels assigned yet</p>
                    <p style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.5)' }}>
                        Use the form above to assign labels to artists
                    </p>
                </div>
            ) : (
                artists
                    .filter(artist => artistLabelAssignments[artist.uid])
                    .map((artist) => (
                        <div key={artist.uid} className="assignment-card">
                            <div className="assignment-artist-info">
                                <Users size={16} className="assignment-icon" />
                                <div>
                                    <div className="assignment-artist-name">{artist.name}</div>
                                    <div className="assignment-artist-email">{artist.email}</div>
                                </div>
                            </div>
                            <div className="assignment-label-badge">
                                <Tag size={14} />
                                {artistLabelAssignments[artist.uid]}
                            </div>
                            <button
                                className="btn-remove-assignment"
                                onClick={() => assignLabelToArtist(artist.uid, '')}
                                title="Remove assignment"
                            >
                                <Trash2 size={14} />
                            </button>
                        </div>
                    ))
            )}
        </div>
    </div>
</div>


{/* ADD THESE NEW STYLES TO THE <style> TAG */ }

.assignment - form - horizontal {
    padding: 2rem;
    background: rgba(255, 255, 255, 0.02);
    border - bottom: 1px solid rgba(255, 255, 255, 0.1);
    display: flex;
    gap: 1.5rem;
    align - items: flex - end;
}

.form - group - horizontal {
    flex: 1;
    display: flex;
    flex - direction: column;
    gap: 0.5rem;
}

.form - label - horizontal {
    font - size: 0.875rem;
    font - weight: 600;
    color: rgba(255, 255, 255, 0.7);
    text - transform: uppercase;
    letter - spacing: 0.5px;
}

.form - select - horizontal {
    padding: 0.875rem 1.25rem;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border - radius: 8px;
    color: white;
    font - size: 1rem;
    cursor: pointer;
    transition: all 0.2s;
}

.form - select - horizontal:focus {
    outline: none;
    border - color: var(--color - primary);
    background: rgba(255, 255, 255, 0.08);
}

.form - select - horizontal option {
    background: #1a1a2e;
    color: white;
}

.btn - assign - horizontal {
    display: flex;
    align - items: center;
    gap: 0.5rem;
    padding: 0.875rem 2rem;
    background: linear - gradient(135deg, rgba(168, 85, 247, 0.2), rgba(139, 92, 246, 0.2));
    border: 1px solid rgba(168, 85, 247, 0.4);
    color: #A855F7;
    border - radius: 8px;
    font - weight: 600;
    font - size: 1rem;
    cursor: pointer;
    transition: all 0.3s;
    white - space: nowrap;
}

.btn - assign - horizontal: hover: not(: disabled) {
    background: linear - gradient(135deg, rgba(168, 85, 247, 0.3), rgba(139, 92, 246, 0.3));
    transform: translateY(-2px);
    box - shadow: 0 8px 20px rgba(168, 85, 247, 0.3);
}

.btn - assign - horizontal:disabled {
    opacity: 0.4;
    cursor: not - allowed;
}

.assignments - list - section {
    padding: 2rem;
}

.assignments - header {
    display: flex;
    justify - content: space - between;
    align - items: center;
    margin - bottom: 1.5rem;
    padding - bottom: 1rem;
    border - bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.assignments - header h3 {
    margin: 0;
    font - size: 1.125rem;
    color: white;
}

.assignments - count {
    padding: 0.375rem 0.875rem;
    background: rgba(168, 85, 247, 0.15);
    border: 1px solid rgba(168, 85, 247, 0.3);
    color: #A855F7;
    border - radius: 20px;
    font - size: 0.8125rem;
    font - weight: 600;
}

.assignments - grid {
    display: grid;
    grid - template - columns: repeat(auto - fill, minmax(350px, 1fr));
    gap: 1rem;
}

.assignment - card {
    display: flex;
    align - items: center;
    gap: 1rem;
    padding: 1.25rem;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border - radius: 12px;
    transition: all 0.2s;
}

.assignment - card:hover {
    background: rgba(255, 255, 255, 0.05);
    border - color: rgba(168, 85, 247, 0.3);
    transform: translateY(-2px);
}

.assignment - artist - info {
    flex: 1;
    display: flex;
    align - items: center;
    gap: 0.75rem;
}

.assignment - icon {
    color: rgba(168, 85, 247, 0.7);
}

.assignment - artist - name {
    font - size: 0.9375rem;
    font - weight: 600;
    color: white;
    margin - bottom: 0.25rem;
}

.assignment - artist - email {
    font - size: 0.8125rem;
    color: rgba(255, 255, 255, 0.5);
}

.assignment - label - badge {
    display: flex;
    align - items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    background: rgba(34, 197, 94, 0.15);
    border: 1px solid rgba(34, 197, 94, 0.3);
    color: #22C55E;
    border - radius: 8px;
    font - size: 0.8125rem;
    font - weight: 600;
    white - space: nowrap;
}

.btn - remove - assignment {
    padding: 0.5rem;
    background: rgba(239, 68, 68, 0.1);
    border: 1px solid rgba(239, 68, 68, 0.3);
    color: #EF4444;
    border - radius: 6px;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    align - items: center;
    justify - content: center;
}

.btn - remove - assignment:hover {
    background: rgba(239, 68, 68, 0.2);
    transform: scale(1.1);
}
