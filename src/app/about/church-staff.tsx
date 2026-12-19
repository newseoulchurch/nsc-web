/** @format */

import React from "react";
import StaffVideo from "./staff-video";

export default function ChurchStaff() {
  const churchStaffMembers = [
    {
      id: 0,
      name: "Joe Oh",
      description: "Vision Casting Pastor",
      video: "/assets/videos/church-staff/Pjoe",
    },
    {
      id: 1,
      name: "Elias Kim",
      description: "Admin Pastor",
      video: "/assets/videos/church-staff/PElias",
    },
    {
      id: 2,
      name: "Margot Chae",
      description: "Space / Kitchen",
      video: "/assets/videos/church-staff/Margot",
    },
    {
      id: 3,
      name: "Isak Choi",
      description: "Praxis",
      video: "/assets/videos/church-staff/Isak",
    },

    // {
    //   id: 4,
    //   name: "Carmen",
    //   description: "Kids' Ministry",
    //   image: "/assets/images/about/church-staff/CarmenGif.gif",
    // },
    {
      id: 5,
      name: "Monica Oh",
      description: "Family / Women",
      video: "/assets/videos/church-staff/Monica",
    },
    {
      id: 6,
      name: "Eugene Hong",
      description: "Worship",
      video: "/assets/videos/church-staff/Eugene",
    },
    {
      id: 7,
      name: "Jaedong Na",
      description: "Creative Technology",
      video: "/assets/videos/church-staff/Jaedong",
    },
    {
      id: 22,
      name: "Grace Na",
      description: "Archives",
      video: "/assets/videos/church-staff/Grace",
    },
    {
      id: 23,
      name: "Nabi Sanni",
      description: "Welcoming",
      video: "/assets/videos/church-staff/Nabi",
    },
    {
      id: 24,
      name: "Rachel Hwang",
      description: "Admin",
      video: "/assets/videos/church-staff/Rachel",
    },

    // {
    //   id: 8,
    //   name: "Kathy",
    //   description: "Women Ministry",
    //   image: "/assets/images/about/church-staff/KathyGif.gif",
    // },
    {
      id: 9,
      name: "Sohee Kim",
      description: "Videography",
      video: "/assets/videos/church-staff/Sohee",
    },
    {
      id: 10,
      name: "Helen Kang",
      description: "Publication / Education",
      video: "/assets/videos/church-staff/Helen",
    },
    // {
    //   id: 12,
    //   name: "Stella Jung",
    //   description: "Administration",
    //   image: "/assets/images/about/church-staff/StellaGif.gif",
    // }
    // {
    //   id: 15,
    //   name: "Lara Thompson",
    //   description: "Outreach",
    //   image: "/assets/images/about/church-staff/LaraGif.gif",
    // },
    // {
    //   id: 16,
    //   name: "Emily Jystad",
    //   description: "Welcoming",
    //   image: "/assets/images/about/church-staff/EmilyGif.gif",
    // },
    // {
    //   id: 17,
    //   name: "Ellie Moon",
    //   description: "Media",
    //   image: "/assets/images/about/church-staff/EllieGif.gif",
    // },
    {
      id: 18,
      name: "Enzo Choi",
      description: "Fellowship",
      video: "/assets/videos/church-staff/Enzo",
    },
    // {
    //   id: 19,
    //   name: "Victor Lee",
    //   description: "Facilities",
    //   image: "/assets/images/about/church-staff/VictorGif.gif",
    // },
    {
      id: 20,
      name: "Elaina Choi",
      description: "Service",
      video: "/assets/videos/church-staff/Elaina",
    },
    {
      id: 21,
      name: "Chanhee Lee",
      description: "Software / Choir",
      video: "/assets/videos/church-staff/Chanhee",
    },
    {
      id: 25,
      name: "Hiwan Bayru",
      description: "Communications",
      video: "/assets/videos/church-staff/Hiwan",
    },
    {
      id: 26,
      name: "Grace Bae",
      description: "Fellowship",
      video: "/assets/videos/church-staff/GraceBae",
    },
  ];
  return (
    <div className=" mt-[104px] mb-[97px] items-center">
      <section className="text-center gap-16 flex flex-col ">
        <div className="text-3xl sm:text-4xl font-bold">CHURCH STAFF</div>
        <div className="text-3xl sm:text-2xl font-bold">Core staff</div>
        <div
          className="col-span-full flex justify-center"
          style={{ marginTop: "-50px" }}
        >
          <div className="w-1/2 h-[2px] bg-gray-400"></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {churchStaffMembers.map((member, index) => (
            <React.Fragment key={member.id}>
              <div className="flex flex-col items-center gap-2">
                <StaffVideo src={member.video} name={member.name} />

                <div className="text-lg font-bold mt-[10px]">{member.name}</div>
                <div className="text-lg text-[#8F8F8F] font-bold">
                  {member.description}
                </div>
              </div>

              {/* 9번째 이후에 Divider 추가 */}
              {index === 9 && (
                <div className="col-span-full justify-center my-10">
                  <div className="text-3xl sm:text-2xl font-bold">
                    Lay staff
                  </div>
                  <div className="col-span-full flex justify-center my-3">
                    <div className="w-1/2 h-[2px] bg-gray-400"></div>
                  </div>
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </section>
    </div>
  );
}
