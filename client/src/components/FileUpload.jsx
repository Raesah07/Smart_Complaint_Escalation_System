const FileUpload = ({ onChange, selectedFile }) => {
  return (
    <div className="space-y-3">
      <label className="label">Complaint image</label>
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-[24px] border border-dashed border-slate-300 bg-white/70 px-6 py-8 text-center transition hover:border-slate-500 hover:bg-white">
        <span className="text-sm font-semibold text-slate-800">Choose an image</span>
        <span className="mt-2 text-xs text-slate-500">PNG, JPG, or JPEG up to 5MB</span>
        <input className="hidden" type="file" accept="image/*" onChange={onChange} />
      </label>
      {selectedFile ? (
        <p className="text-sm text-slate-600">Selected file: {selectedFile.name}</p>
      ) : (
        <p className="text-sm text-slate-500">Upload is optional but useful for faster resolution.</p>
      )}
    </div>
  );
};

export default FileUpload;

