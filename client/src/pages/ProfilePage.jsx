import React, { useContext, useState } from "react";
import assets from "../assets/assets";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";

const ProfilePage = () => {
	const { authUser, updateProfile } = useContext(AuthContext);
	const navigate = useNavigate();
	const [image, setImage] = useState(null);
	const [name, setName] = useState(authUser.fullName || "");
	const [bio, setBio] = useState(authUser.bio || "");

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!image) {
			await updateProfile({ fullName: name, bio });
			navigate("/");
			return;
		}

		const reader = new FileReader();
		reader.readAsDataURL(image);
		reader.onload = async () => {
			const base64Image = reader.result;
			await updateProfile({
				fullName: name,
				bio,
				profilePic: base64Image,
			});
			navigate("/");
		};
	};

	return (
		<div className="min-h-screen bg-cover bg-no-repeat flex items-center justify-center">
			<div className="w-5/6 max-w-2xl backdrop-blur-2xl text-gray-300  border-2 border-gray-400 flex items-center justify-between max-sm:flex-col-reverse rounded-lg">
				<form
					onSubmit={handleSubmit}
					className="flex flex-col gap-5 p-10 flex-1"
				>
					<h3 className="text-lg">Profile details</h3>
					<label
						htmlFor="avatar"
						className="flex items-center gap-3 cursor-pointer"
					>
						<input
							onChange={(e) => setImage(e.target.files[0])}
							type="file"
							name="avatar"
							id="avatar"
							accept=".png, .jpeg, .jpg"
							hidden
						/>
						<img
							src={
								image
									? URL.createObjectURL(image)
									: assets.avatar_icon
							}
							alt="avatar"
							className={`w-12 h-12 aspect-square ${
								image && "rounded-full"
							}`}
						/>
						Upload profile image
					</label>
					<input
						onChange={(e) => {
							setName(e.target.value);
						}}
						value={name}
						type="text"
						placeholder="Your name"
						className="p-2 border border-gray-300 rounded-md  focus:outline-none focus:ring-2 focus:ring-sky-500"
						required
					/>
					<textarea
						onChange={(e) => {
							setBio(e.target.value);
						}}
						value={bio}
						rows={4}
						name="bio"
						id="bio"
						placeholder="Write profile bio"
						className="p-2 border border-gray-300 rounded-md  focus:outline-none focus:ring-2 focus:ring-sky-500"
						required
					></textarea>
					<button
						type="submit"
						className="p-2 text-lg bg-gradient-to-r from-cyan-400 to-sky-600 text-white rounded-md cursor-pointer"
					>
						Save
					</button>
				</form>
				<img
					src={authUser.profilePic || assets.logo_icon}
					alt=""
					className={`max-w-44 aspect-square rounded-full mx-10 max-sm:mt-10 ${
						authUser.profilePic && "rounded-full"
					}`}
				/>
			</div>
		</div>
	);
};

export default ProfilePage;
