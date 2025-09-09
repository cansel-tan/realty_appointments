<template>
  <div class="min-h-screen bg-white">
    <CreateAppointmentModal
      :is-open="showCreateModal"
      @close="showCreateModal = false"
      @created="handleAppointmentCreated"
    />

    <EditAppointmentModal
      :is-open="showEditModal"
      :appointment="selectedAppointment"
      @close="showEditModal = false"
      @updated="handleAppointmentUpdated"
    />
    <div class="px-4 sm:px-6 py-4">
      <div
        class="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-4 space-y-4 lg:space-y-0"
      >
        <div class="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full lg:w-auto">
          <div class="flex items-center">
            <button
              v-for="agent in firstAgents"
              :key="agent.id"
              @click="toggleAgentFilter(agent.id)"
              :class="[
                'w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-medium text-xs sm:text-sm transition-all -ml-1 first:ml-0',
                selectedAgents.has(agent.id)
                  ? 'ring-4 ring-pink-500 ring-offset-2'
                  : 'opacity-80 hover:opacity-100',
              ]"
              :style="{
                backgroundColor: agent.themeColor,
                color:
                  agent.themeColor === '#FDE047' || agent.themeColor === '#FEF3C7'
                    ? '#000000'
                    : '#FFFFFF',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.06)',
                border: selectedAgents.has(agent.id)
                  ? '3px solid #ec4899'
                  : '1px solid rgba(255,255,255,0.3)',
              }"
              :title="agent.name"
            >
              {{ getAgentInitials(agent.name) }}
            </button>

            <button
              v-if="restAgentCount > 0"
              @click="showMoreAgentsModal = true"
              class="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gray-300 text-gray-700 flex items-center justify-center text-xs sm:text-sm font-medium -ml-1 hover:bg-gray-400 transition-colors cursor-pointer"
              style="
                box-shadow:
                  0 2px 4px rgba(0, 0, 0, 0.1),
                  0 1px 2px rgba(0, 0, 0, 0.06);
                border: 1px solid rgba(0, 0, 0, 0.1);
              "
              title="More agents"
            >
              +{{ restAgentCount }}
            </button>
          </div>

          <div
            class="flex flex-col sm:flex-row items-stretch sm:items-end gap-3 sm:gap-4 w-full sm:w-auto"
          >
            <div class="relative w-full sm:w-48 status-dropdown">
              <button
                @click="showStatusDropdown = !showStatusDropdown"
                class="px-4 h-11 border border-gray-300 rounded-lg text-sm w-full focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 bg-white hover:border-gray-400 transition-colors shadow-sm flex items-center justify-between"
              >
                <span>{{ getStatusLabel(statusFilter) }}</span>
                <svg
                  class="w-5 h-5 text-gray-500 transition-transform flex-shrink-0"
                  :class="{ 'rotate-180': showStatusDropdown }"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              <div
                v-if="showStatusDropdown"
                class="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 overflow-hidden"
              >
                <button
                  v-for="option in statusOptions"
                  :key="option.value"
                  @click="selectStatus(option.value)"
                  class="w-full px-4 py-3 text-left text-sm hover:bg-gray-50 transition-colors flex items-center justify-between"
                  :class="{ 'bg-pink-50 text-pink-700': statusFilter === option.value }"
                >
                  <span>{{ option.label }}</span>
                  <div
                    v-if="statusFilter === option.value"
                    class="w-2 h-2 bg-pink-500 rounded-full"
                  ></div>
                </button>
              </div>
            </div>
            <div class="relative w-full sm:w-56">
              <label
                class="absolute left-3 top-1 text-xs text-gray-500 pointer-events-none z-10 bg-white px-1"
              >
                From
              </label>
              <div class="relative">
                <input
                  v-model="dateFrom"
                  @change="applyFilters"
                  type="datetime-local"
                  class="h-11 w-full border border-gray-300 rounded-lg text-sm pl-3 pr-10 pt-5 pb-1 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 bg-white hover:border-gray-400 transition-colors shadow-sm [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-3 [&::-webkit-calendar-picker-indicator]:w-5 [&::-webkit-calendar-picker-indicator]:h-5 [&::-webkit-calendar-picker-indicator]:cursor-pointer"
                />
                <div
                  class="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none"
                >
                  <svg
                    class="w-5 h-5 text-gray-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div class="relative w-full sm:w-56">
              <label
                class="absolute left-3 top-1 text-xs text-gray-500 pointer-events-none z-10 bg-white px-1"
              >
                To
              </label>
              <div class="relative">
                <input
                  v-model="dateTo"
                  @change="applyFilters"
                  type="datetime-local"
                  class="h-11 w-full border border-gray-300 rounded-lg text-sm pl-3 pr-10 pt-5 pb-1 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 bg-white hover:border-gray-400 transition-colors shadow-sm [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-3 [&::-webkit-calendar-picker-indicator]:w-5 [&::-webkit-calendar-picker-indicator]:h-5 [&::-webkit-calendar-picker-indicator]:cursor-pointer"
                />
                <div
                  class="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none"
                >
                  <svg
                    class="w-5 h-5 text-gray-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="flex items-end w-full sm:w-auto">
          <input
            v-model="searchQuery"
            @input="applyFilters"
            type="text"
            placeholder="Search..."
            class="h-11 px-3 border border-gray-300 border-r-0 rounded-l-md text-sm w-full sm:w-[300px] focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
          />
          <button
            @click="applyFilters"
            class="h-11 w-11 border border-pink-500 rounded-r-md flex items-center justify-center text-pink-600 hover:bg-pink-600 hover:text-white transition-colors"
            title="Search"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </button>
        </div>
      </div>

      <div class="border-t border-gray-300 mb-4"></div>

      <div
        class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 space-y-3 sm:space-y-0"
      >
        <p class="text-sm text-gray-600">{{ totalAppointments }} Appointments found.</p>

        <button
          @click="openCreateForm"
          class="bg-pink-600 hover:bg-pink-700 text-white px-4 sm:px-5 py-2.5 rounded-md text-sm flex items-center justify-center gap-2 shadow-sm w-full sm:w-auto"
        >
          <span class="w-5 h-5 rounded-full bg-white flex items-center justify-center">
            <svg
              class="w-3.5 h-3.5 text-pink-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 4v16m8-8H4"
              />
            </svg>
          </span>
          <span class="hidden sm:inline">Create Appointment</span>
          <span class="sm:hidden">Create</span>
        </button>
      </div>

      <div v-if="loading" class="flex justify-center items-center py-12">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600"></div>
      </div>

      <div v-else-if="error" class="bg-pink-50 border border-pink-200 rounded-lg p-8 text-center">
        <div class="text-red-600 mb-4">
          <div
            class="w-12 h-12 mx-auto mb-4 bg-red-500 rounded-full flex items-center justify-center"
          >
            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <p class="text-lg font-medium text-red-600">{{ error }}</p>
        </div>
        <button
          @click="fetchData"
          class="bg-pink-600 hover:bg-pink-700 text-white px-4 py-2 rounded-lg"
        >
          Try Again
        </button>
      </div>

      <div v-else-if="paginatedAppointments.length > 0" class="space-y-2">
        <div
          v-for="(a, i) in paginatedAppointments"
          :key="a.id"
          :class="[
            i % 2 === 0 ? 'bg-gray-100' : 'bg-white',
            'rounded-xl border border-gray-200 overflow-hidden cursor-pointer hover:shadow-md transition-shadow',
          ]"
          @click="openEditModal(a)"
        >
          <div class="grid grid-cols-1 lg:grid-cols-[460px_1fr_300px_200px] items-center">
            <div class="pl-4 sm:pl-12 pr-4 py-4">
              <div class="flex items-start lg:items-center">
                <div class="w-5 mr-3 flex flex-col gap-2 text-gray-500 items-center flex-shrink-0">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                    />
                  </svg>
                </div>

                <div class="min-w-0 flex-1">
                  <div class="font-semibold text-gray-900 break-words">
                    {{ a.contact.fullName }}
                  </div>
                  <div class="text-sm text-gray-600 break-words">{{ a.contact.email }}</div>
                  <div class="text-sm text-gray-600 break-words">{{ a.contact.phone }}</div>
                </div>
              </div>
            </div>

            <div class="px-4 py-4 lg:border-l lg:border-gray-200">
              <div class="flex items-start gap-2 text-gray-800">
                <svg
                  class="w-4 h-4 text-gray-500 shrink-0 mt-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0a1 1 0 01-1-1"
                  />
                </svg>
                <span class="text-sm leading-5 break-words">{{ a.address }}</span>
              </div>
            </div>

            <div class="px-4 py-4 flex items-center justify-start lg:border-l lg:border-gray-200">
              <div
                class="bg-pink-600 rounded-full h-10 pl-2 pr-3 flex items-center gap-2 w-full lg:w-auto"
              >
                <span
                  :class="[
                    'bg-white rounded-full h-8 px-2 flex items-center gap-1 text-xs font-semibold',
                    statusColorClass(a.status),
                  ]"
                >
                  <span>{{ a.status.charAt(0).toUpperCase() + a.status.slice(1) }}</span>
                  <span v-if="a.status === 'upcoming'" class="text-black">
                    {{ getTimeUntilAppointment(a.dateISO) }}
                  </span>
                </span>

                <span class="text-white w-7 h-7 flex items-center justify-center">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </span>
                <span class="text-white text-xs font-medium">
                  {{ formatAppointmentTime(a.dateISO) }}
                </span>
              </div>
            </div>

            <div class="p-4 flex items-center justify-center gap-0 lg:border-l lg:border-gray-200">
              <div v-if="a.agents.length === 0" class="text-xs text-gray-500">No agents</div>
              <div
                v-for="(ag, agIndex) in a.agents.slice(0, 4)"
                :key="ag.id"
                :class="[
                  'w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-white text-xs sm:text-sm font-semibold -ml-1 first:ml-0',
                  selectedAgents.has(ag.id) ? 'ring-4 ring-pink-500 ring-offset-2' : '',
                ]"
                @click.stop="toggleAgentFilter(ag.id)"
                :style="{
                  backgroundColor: getAgentDisplayColor(ag, agIndex),
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.06)',
                  border: selectedAgents.has(ag.id)
                    ? '3px solid #ec4899'
                    : '1px solid rgba(255,255,255,0.3)',
                }"
                :title="ag.name"
              >
                {{ getAgentInitials(ag.name) }}
              </div>
              <button
                v-if="a.agents.length > 4"
                @click.stop="openAppointmentAgentsModal(a.agents)"
                class="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gray-300 text-gray-700 flex items-center justify-center text-xs sm:text-sm font-medium -ml-1 hover:bg-gray-400 transition-colors cursor-pointer"
                style="
                  box-shadow:
                    0 2px 4px rgba(0, 0, 0, 0.1),
                    0 1px 2px rgba(0, 0, 0, 0.06);
                  border: 1px solid rgba(0, 0, 0, 0.1);
                "
                :title="`Show all ${a.agents.length} agents`"
              >
                +{{ a.agents.length - 4 }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="space-y-1">
        <div
          v-for="(a, i) in paginatedAppointments"
          :key="a.id"
          :class="[
            i % 2 === 0 ? 'bg-white' : 'bg-gray-400',
            'rounded-xl border border-gray-400 overflow-hidden',
          ]"
        >
          <div class="flex items-center justify-between">
            <div class="flex items-start space-x-3 flex-1">
              <div class="flex flex-col space-y-1 mt-0.5">
                <svg
                  class="w-3 h-3 text-gray-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                <svg
                  class="w-3 h-3 text-gray-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                <svg
                  class="w-3 h-3 text-gray-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
              </div>
              <div class="flex-1">
                <div class="font-medium text-gray-900 text-sm">
                  {{ a.contact.fullName }}
                </div>
                <div class="text-xs text-gray-600">{{ a.contact.email }}</div>
                <div class="text-xs text-gray-600">{{ a.contact.phone }}</div>
              </div>
            </div>

            <div class="flex items-start space-x-2 flex-1">
              <svg
                class="w-3 h-3 text-gray-500 mt-0.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0a1 1 0 01-1-1"
                />
              </svg>
              <div class="text-xs text-gray-700">{{ a.address }}</div>
            </div>

            <div class="flex items-center space-x-3">
              <span
                :class="[
                  'w-5 h-5 rounded-full text-xs font-medium text-white',
                  {
                    'bg-red-500': a.status === 'cancelled',
                    'bg-green-500': a.status === 'completed',
                    'bg-pink-500': a.status === 'upcoming',
                  },
                ]"
              >
                {{ a.status.charAt(0).toUpperCase() + a.status.slice(1) }}
                <span v-if="a.status === 'upcoming'" class="ml-1">
                  {{ getTimeUntilAppointment(a.dateISO) }}
                </span>
              </span>

              <div class="flex items-center text-xs text-gray-600">
                <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                {{ formatAppointmentTime(a.dateISO) }}
              </div>

              <div class="flex items-center space-x-1">
                <div
                  v-for="agent in a.agents.slice(0, 4)"
                  :key="agent.id"
                  class="w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] font-medium"
                  :style="{ backgroundColor: agent.themeColor }"
                  :title="agent.name"
                >
                  {{ getAgentInitials(agent.name) }}
                </div>
                <button
                  v-if="a.agents.length > 4"
                  @click="openAppointmentAgentsModal(a.agents)"
                  class="w-5 h-5 rounded-full bg-gray-300 text-gray-700 flex items-center justify-center text-[10px] font-medium hover:bg-gray-400 transition-colors cursor-pointer"
                  :title="`Show all ${a.agents.length} agents`"
                >
                  +{{ a.agents.length - 4 }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="totalPages > 1" class="flex items-center justify-center sm:justify-end mt-4">
        <div class="flex items-center space-x-1 sm:space-x-2">
          <button
            @click="prevPage"
            :disabled="currentPage === 1"
            class="w-8 h-8 rounded border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
          <button
            v-for="page in visiblePages"
            :key="page"
            @click="setPage(page)"
            :class="[
              'w-8 h-8 rounded text-sm font-medium',
              page === currentPage
                ? 'bg-pink-600 text-white border-pink-600'
                : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100',
            ]"
          >
            {{ page }}
          </button>
          <button
            @click="nextPage"
            :disabled="currentPage === totalPages"
            class="w-8 h-8 rounded border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <div
      v-if="showMoreAgentsModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click="showMoreAgentsModal = false"
    >
      <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4" @click.stop>
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold">All Agents</h3>
          <button @click="showMoreAgentsModal = false" class="text-gray-500 hover:text-gray-700">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div class="grid grid-cols-3 gap-3">
          <button
            v-for="agent in agentsStore.agentList"
            :key="agent.id"
            @click="toggleAgentFilter(agent.id)"
            :class="[
              'w-12 h-12 rounded-full flex items-center justify-center font-medium text-sm transition-all',
              selectedAgents.has(agent.id)
                ? 'ring-4 ring-pink-500 ring-offset-2'
                : 'opacity-80 hover:opacity-100',
            ]"
            :style="{
              backgroundColor: agent.themeColor,
              color:
                agent.themeColor === '#FDE047' || agent.themeColor === '#FEF3C7'
                  ? '#000000'
                  : '#FFFFFF',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.06)',
              border: selectedAgents.has(agent.id)
                ? '3px solid #ec4899'
                : '1px solid rgba(255,255,255,0.3)',
            }"
            :title="agent.name"
          >
            {{ getAgentInitials(agent.name) }}
          </button>
        </div>

        <div class="mt-4 text-sm text-gray-600">{{ selectedAgents.size }} agent(s) selected</div>
      </div>
    </div>

    <div
      v-if="showAppointmentAgentsModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click="showAppointmentAgentsModal = false"
    >
      <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4" @click.stop>
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold">Appointment Agents</h3>
          <button
            @click="showAppointmentAgentsModal = false"
            class="text-gray-500 hover:text-gray-700"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div class="grid grid-cols-3 gap-3">
          <button
            v-for="agent in currentAppointmentAgents"
            :key="agent.id"
            @click="toggleAgentFilter(agent.id)"
            :class="[
              'w-12 h-12 rounded-full flex items-center justify-center font-medium text-sm transition-all',
              selectedAgents.has(agent.id)
                ? 'ring-4 ring-pink-500 ring-offset-2'
                : 'opacity-80 hover:opacity-100',
            ]"
            :style="{
              backgroundColor: agent.themeColor,
              color:
                agent.themeColor === '#FDE047' || agent.themeColor === '#FEF3C7'
                  ? '#000000'
                  : '#FFFFFF',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.06)',
              border: selectedAgents.has(agent.id)
                ? '3px solid #ec4899'
                : '1px solid rgba(255,255,255,0.3)',
            }"
            :title="agent.name"
          >
            {{ getAgentInitials(agent.name) }}
          </button>
        </div>

        <div class="mt-4 text-sm text-gray-600">
          {{ currentAppointmentAgents.length }} agent(s) for this appointment
        </div>
      </div>
    </div>
  </div>

  <div
    v-if="showToast"
    class="fixed top-4 right-4 z-50 max-w-sm w-full bg-white rounded-lg shadow-lg border-l-4 p-4 transform transition-all duration-300 ease-in-out"
    :class="toastType === 'success' ? 'border-green-500' : 'border-red-500'"
  >
    <div class="flex items-center">
      <div class="flex-shrink-0">
        <svg
          v-if="toastType === 'success'"
          class="w-5 h-5 text-green-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M5 13l4 4L19 7"
          />
        </svg>
        <svg
          v-else
          class="w-5 h-5 text-red-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </div>
      <div class="ml-3">
        <p class="text-sm font-medium text-gray-900">{{ toastMessage }}</p>
      </div>
      <div class="ml-auto pl-3">
        <button
          @click="showToast = false"
          class="inline-flex text-gray-400 hover:text-gray-600 focus:outline-none"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useAppointmentsStore } from '@/stores/appointments.store'
import { useAgentsStore } from '@/stores/agents.store'
import {
  formatAppointmentTime,
  getTimeUntilAppointment,
  type Appointment,
} from '@/types/appointments'
import CreateAppointmentModal from '@/components/CreateAppointmentModal.vue'
import EditAppointmentModal from '@/components/EditAppointmentModal.vue'

const appointmentsStore = useAppointmentsStore()
const agentsStore = useAgentsStore()

const searchQuery = ref('')
const statusFilter = ref('all')
const dateFrom = ref('')
const dateTo = ref('')
const selectedAgents = ref(new Set<string>())
const showCreateModal = ref(false)
const showEditModal = ref(false)
const showMoreAgentsModal = ref(false)
const showAppointmentAgentsModal = ref(false)
const showStatusDropdown = ref(false)
const selectedAppointment = ref<Appointment | null>(null)
const currentAppointmentAgents = ref<{ id: string; name: string; themeColor: string }[]>([])
const showToast = ref(false)
const toastMessage = ref('')
const toastType = ref<'success' | 'error'>('success')

const statusOptions = [
  { value: 'all', label: 'All Statuses' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'completed', label: 'Completed' },
]

const firstAgents = computed(() => {
  const agents = agentsStore.agentList?.slice(0, 5) || []
  return agents.map((agent, index) => {
    const fallbackColors = ['#FDE047', '#3B82F6', '#F97316', '#8B5CF6', '#10B981']

    const finalColor =
      agent.themeColor && agent.themeColor !== '#999' ? agent.themeColor : fallbackColors[index]
    return {
      ...agent,
      themeColor: finalColor,
    }
  })
})
const restAgentCount = computed(() => Math.max((agentsStore.agentList?.length || 0) - 5, 0))

const totalAppointments = computed(() => appointmentsStore.pagination.totalItems || 0)
const paginatedAppointments = computed(() => appointmentsStore.paginatedAppointments || [])
const loading = computed(() => appointmentsStore.loading)
const error = computed(() => appointmentsStore.error)

const currentPage = computed(() => appointmentsStore.pagination.page)
const totalPages = computed(() => appointmentsStore.pagination.totalPages)

const visiblePages = computed(() => {
  const current = currentPage.value
  const total = totalPages.value
  const pages: number[] = []
  const start = Math.max(1, current - 2)
  const end = Math.min(total, start + 4)
  for (let i = start; i <= end; i++) pages.push(i)
  return pages
})

function statusColorClass(status: string): string {
  switch (status) {
    case 'cancelled':
      return 'text-red-600'
    case 'completed':
      return 'text-emerald-600'
    case 'upcoming':
    default:
      return 'text-amber-600'
  }
}

function getAgentInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')
    .slice(0, 2)
}

function getAgentDisplayColor(agent: any, index: number): string {
  const fallbackColors = [
    '#FDE047',
    '#3B82F6',
    '#F97316',
    '#8B5CF6',
    '#10B981',
    '#E11D48',
    '#0EA5E9',
    '#A855F7',
  ]

  return agent.themeColor && agent.themeColor !== '#999'
    ? agent.themeColor
    : fallbackColors[index % fallbackColors.length]
}
function toggleAgentFilter(id: string) {
  if (selectedAgents.value.has(id)) selectedAgents.value.delete(id)
  else selectedAgents.value.add(id)
  console.log('Selected agents:', Array.from(selectedAgents.value))
  applyFilters()
}

function openAppointmentAgentsModal(agents: { id: string; name: string; themeColor: string }[]) {
  currentAppointmentAgents.value = agents
  showAppointmentAgentsModal.value = true
}

function getStatusLabel(value: string) {
  const option = statusOptions.find((opt) => opt.value === value)
  return option ? option.label : 'All Statuses'
}

function selectStatus(value: string) {
  statusFilter.value = value
  showStatusDropdown.value = false
  applyFilters()
}
function applyFilters() {
  console.log('Applying filters:', {
    search: searchQuery.value,
    status: statusFilter.value,
    dateFrom: dateFrom.value,
    dateTo: dateTo.value,
    selectedAgents: Array.from(selectedAgents.value),
  })

  appointmentsStore.setSearch(searchQuery.value)
  appointmentsStore.setStatus(statusFilter.value)
  appointmentsStore.setDateRange(dateFrom.value || undefined, dateTo.value || undefined)
  appointmentsStore.setAgentFilter(Array.from(selectedAgents.value))

  appointmentsStore.fetchAppointments()
}
function setPage(p: number) {
  appointmentsStore.setPage(p)
}
function prevPage() {
  appointmentsStore.prevPage()
}
function nextPage() {
  appointmentsStore.nextPage()
}
function openCreateForm() {
  showCreateModal.value = true
}

function handleAppointmentCreated() {
  appointmentsStore.fetchAppointments()
  showSuccessToast('Appointment created successfully!')
}

function handleAppointmentUpdated() {
  appointmentsStore.fetchAppointments()
  showSuccessToast('Appointment updated successfully!')
}

function showSuccessToast(message: string) {
  toastMessage.value = message
  toastType.value = 'success'
  showToast.value = true
  setTimeout(() => {
    showToast.value = false
  }, 3000)
}

function showErrorToast(message: string) {
  toastMessage.value = message
  toastType.value = 'error'
  showToast.value = true
  setTimeout(() => {
    showToast.value = false
  }, 3000)
}

function openEditModal(appointment: Appointment) {
  selectedAppointment.value = appointment
  showEditModal.value = true
}
function fetchData() {
  appointmentsStore.initialize()
}

onMounted(async () => {
  try {
    await Promise.all([agentsStore.initialize(), appointmentsStore.initialize()])
  } catch (error) {
    console.warn('Some data failed to load:', error)
    if (!agentsStore.agentList?.length) {
      console.warn('Agents not available, using fallback colors')
    }
  }

  document.addEventListener('click', (e) => {
    if (!(e.target as Element).closest('.status-dropdown')) {
      showStatusDropdown.value = false
    }
  })
})
</script>
