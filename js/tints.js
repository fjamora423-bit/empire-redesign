/* The models' textures live on Roblox's servers, not in the file, so their colours here are picked by us, by name.
   Each rule: [colour low, colour high, height where it changes, how soft, snow on top]. null = don't draw. */
(function () {
  'use strict';
  function h(s) { return [1, 3, 5].map(function (i) { return parseInt(s.substr(i, 2), 16) / 255; }); }
  var R = [
    [/Banana.*#leaf/, '#3f8f3a', '#86c14e', .5, .5], [/Palm.*#leaf/, '#4c7f2f', '#8fae42', .5, .5], [/#leaf/, '#3a7f3c', '#7fb24c', .5, .5], [/#trunk/, '#7d5b3c', '#a37f58', .5, .5], [/#grass/, '#6fa04a', '#a9c866', .5, .4], [/#bloom/, '#4c8a3c', '#f07fc0', .66, .02],
    [/Fort_Tower/, '#3b3e4c', '#5c5f6e', .5, .5], [/Prop_Barrier_01\/Mesh2|Barrier_Short_01\/Mesh1/, '#666a7c', '#25437f', .3, .01], [/Prop_Barrier_01\/Mesh1|Barrier_Short_01\/Mesh2/, '#25437f', '#25437f', .5], [/Prop_Barrier_05/, '#666a7c', '#858a9e', .5],
    [/Grandstand_Seating/, '#2a63d8', '#ff5b4a', .52, .01], [/Grandstand_01\/Mesh1/, '#e23b3b', '#e23b3b', .5], [/Grandstand|Bleachers/, '#b9c0ce', '#e9edf4', .5, .4], [/WaterTower/, '#465066', '#f4f1ea', .53, .01], [/Light_Stadium/, '#3a3f4e', '#fbfcff', .8, .01], [/Prop_Entry_01/, '#2b3042', '#e23b3b', .63, .01], [/Bld_Tower_01\/Mesh/, '#dde2ea', '#3a4a68', .67, .01],
    [/Shop_Open|Tent_Open/, '#8a5a34', '#f3b43c', .45, .01], [/Street_Lamp/, '#3a3f4e', '#ffe9b0', .81, .01], [/Prop_Well/, '#9a938c', '#8a4f3a', .62, .02], [/House_Roof_Tile/, '#8f4637', '#b25c44', .5, .4, .55], [/House_Roof_Thatch/, '#b98e54', '#d3aa68', .5, .3, .55],
    [/Flag_04/, '#6b4a34', '#1b3f9c', .56], [/Flag_05/, '#6b4a34', '#2f9be0', .56], [/Flag_03/, '#6b4a34', '#2456c9', .3],
    [/Light_Tree/, '#c99a3c', '#ffe08a', .5, .5], [/Tree_Xmas/, '#8f5229', '#2a86d8', .86], [/Christmas_Tree/, '#5b3a25', '#2f7a4c', .14],
    [/Env_Pine_0[24]\/Mesh1|Env_Pine_01\/Mesh1/, '#4b3626', '#2f6b4b', .06], [/Pine_Cluster/, '#4b3626', '#2f6b4f', .1, .04, .5], [/Pine/, '#4b3626', '#275744', .1],
    [/Tree_Palm|Env_Palm/, '#9a7550', '#6b9f3a', .62, .05], [/Tree_Banana/, '#8c7a48', '#6fb84a', .34, .06], [/Tree_Dead|Bramble/, '#6d5a4b', '#7d6a58', .5],
    [/Swamp_Tree|Mangrove/, '#5a4a3a', '#5f8f3f', .45, .1], [/Birch/, '#d9d5cc', '#a9b86a', .42, .08, .35], [/Tree_(Round|Forest|Fruit|Meadow|Large)/, '#6b4e36', '#5e9e48', .3, .05, .25], [/Tree_Thin/, '#5e4a3a', '#6f9a55', .3, .08, .3],
    [/Bush_Flower|Palm_01_Flowers/, '#3f7a3c', '#c86fb0', .72, .1], [/Flower|Lotus|Lily/, '#5c9a45', '#f08cc0', .5, .15], [/Bush_Dead/, '#7a6a58', '#94836e', .5], [/Bush|Shrub|Fern|Plant_|Succulent|Papyrus|Reeds|Crop|Cabbage|Lettuce|Pumpkin_Plant/, '#2f6f3a', '#4c9a48', .5, .3], [/Grass|Hay|Wheat/, '#6fa04a', '#9cc25e', .5, .3], [/Cactus/, '#4f8a4a', '#6cab5c', .5],
    [/Coral/, '#e0669a', '#f7a07a', .5, .3], [/Crystal_Rock_\w_\d+\/Mesh1/, '#6d6078', '#8a7c96', .5], [/Crystal/, '#8f5cf0', '#6fe0ff', .5, .4],
    [/Hell_Rock|Basalt/, '#3a3540', '#4d4652', .5], [/Hell|Demon|Brazier|Torch|Lantern/, '#5a4638', '#ff9a3c', .72, .06], [/Rock_Swamp/, '#6a6d58', '#8a8f70', .5], [/Rock|Hill|Mountain|Peak/, '#8b837e', '#a79f98', .5, .3],
    [/Cabin_01\/Mesh1/, '#4f3222', '#6b452d', .5], [/Cabin_01\/Mesh2/, '#a8693d', '#a8693d', .5], [/Cabin/, '#8a4f2c', '#6e3d24', .25, .05, .95], [/Lookout/, '#7a4a2c', '#8e5a36', .5, .1, .9], [/Fishing_Hut_01\/Mesh1/, '#32465c', '#32465c', .5], [/Fishing_Hut/, '#3f6f8f', '#3f6f8f', .5, .1, .9], [/Guard_Tower/, '#7b7672', '#8a5a38', .55, .05, .9],
    [/Tent/, '#e88a3a', '#f3b04c', .6], [/Snowman/, '#f2f5ff', '#23252f', .8], [/Candy_Cane/, '#e2424a', '#ffffff', .55, .02], [/Bench/, '#8d4a26', '#a85c30', .5],
    [/Speed_Camera/, '#d9d3c4', '#f0b429', .84], [/Trophy|Coin|Gold|Money/, '#e0a526', '#ffd257', .5, .3], [/Spinner|Trap|Kill/, '#5b5f6e', '#ff3b3b', .45], [/Obstacle_Jump|Jumping_Pole/, '#f4f6ff', '#e84a52', .6], [/Tube/, '#f0b429', '#ff6b5e', .5], [/RaceBox|AlarmButton/, '#e84a52', '#ff7a6e', .5], [/Checkpoint/, '#ffffff', '#2fc46b', .45], [/Sign_Finish|Entry/, '#ffffff', '#22242c', .6],
    [/Stage_Floor|Stage_Steps|Prop_Stage|Platform|Lift|Trolley|Springboard|FloorMat|Ramp/, '#5f86b8', '#8fb4dd', .5], [/Brick/, '#b3563f', '#c46a50', .5], [/Light_Stage|Floor_Light|Stadium/, '#3a3f4e', '#e8edf6', .8], [/Spinkler|Hose/, '#5b6472', '#7e8896', .5],
    [/Lighthouse_01\/Mesh[16]/, '#e25a48', '#f7f3ea', .5], [/Lighthouse/, '#f4efe4', '#e25a48', .72], [/Obelisk|Ruin|Pillar|Archway|Statue|Dwarf|Stonewall|Vase|Pot|Fort/, '#c9b48c', '#e0cda4', .5, .3],
    [/Shop_01/, '#f4efe4', '#f0525c', .54, .01], [/Stall_Cloth|Market/, '#b0774a', '#f0525c', .62], [/Shop_02/, '#f4efe4', '#28b7c4', .54, .01], [/Shop_0?3|Beach_Shop/, '#f4efe4', '#f3b43c', .54, .01],
    [/Glass|Window_\d+_Glass/, '#6f94ad', '#9fc4d8', .5], [/Church|Tower_01_Opt/, '#cfc3b2', '#5f6f8c', .58, .03, .8], [/Roof_Thatch/, '#b98e54', '#cfa566', .5, .3, .8], [/Roof/, '#7a4a3c', '#96604c', .5, .3, .85], [/Preset_\w+|House_Wall|House_Base|House_Beam|House_/, '#a99a88', '#8a4f3a', .56, .04, .85],
    [/Grandstand|Bleachers|Bld_Base|Railing|Garage/, '#e9edf3', '#c7d0dc', .5], [/Barrier|Pit_Wall/, '#f2f4f8', '#e23b3b', .5], [/Veh_|Car_|Kart/, '#22242c', '#e23b3b', .35], [/Banner|Flag/, '#c9b48c', '#e84a52', .4],
    [/Chest|Barrel|Crate|Basket|Fence|Raft|boat|Barge|Cart|Wood|Sign|Board|Pile|Capstan|Pole|Post|Door|Cage/, '#7d5232', '#a06c42', .5], [/Egg/, '#fff0f6', '#ff8fc4', .5, .3]
  ].map(function (r) { return [r[0], [h(r[1]), h(r[2]), r[3], r[4] || .03, r[5] || 0]]; });
  var other = [h('#8d8a90'), h('#a6a3aa'), .5, .3, 0];
  window.TINT = function (n) { var t = /#tree(\d\d)/.exec(n); if (t) return [h('#8a6643'), h('#7da23c'), +t[1] / 100, .02, 0]; for (var i = 0; i < R.length; i++) if (R[i][0].test(n)) return R[i][1]; return other; };
  // Roblox's own terrain colours, warmed a little to match the pictures of the finished game
  window.GROUND = {};
})();
